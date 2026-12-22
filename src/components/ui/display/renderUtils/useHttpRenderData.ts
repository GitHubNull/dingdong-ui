import { computed } from 'vue'
import { isRenderableMediaType } from './httpRaw/media'
import { escapeHtml } from './renderUtils'
import { processResponseBodyDecoding } from './responseBodyDecoding'
import {
  BODY_SYNTAX_MAX_BYTES,
  detectBodyLanguage,
  tokenizeBody,
  tokensToHtml
} from './httpSyntax'

export interface HttpRenderProps {
  content: string
  rawBody?: string
  contentType?: string
  headers?: Record<string, string>
  isRequest?: boolean
}

export interface RenderInfo {
  contentType: string
  size: number
}

const SCRIPT_BLOCK_RE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi

function isPlainTextContentType(contentType: string): boolean {
  return !contentType.includes('text/html') &&
    !contentType.includes('application/xhtml') &&
    !contentType.includes('text/xml') &&
    !contentType.includes('application/xml')
}

/**
 * 渲染视图的数据层：解析内容类型、提取响应体、解压、HTML 安全清理、
 * 媒体 data URL、源码统计与高亮。视图模式与工具栏动作保留在组件内。
 */
export function useHttpRenderData(props: HttpRenderProps) {
  const renderInfo = computed<RenderInfo | null>(() => {
    if (props.contentType && props.rawBody) {
      return {
        contentType: props.contentType,
        size: new TextEncoder().encode(props.rawBody).length
      }
    }

    if (!props.content) return null

    const lines = props.content.split('\n')
    let contentType = 'text/html'
    let bodyStartIndex = -1

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase()
      if (line.startsWith('content-type:')) {
        contentType = line.split(':')[1].trim()
      }
      if (line.trim() === '') {
        bodyStartIndex = i + 1
        break
      }
    }

    const body = bodyStartIndex >= 0 ? lines.slice(bodyStartIndex).join('\n') : props.content
    const size = new TextEncoder().encode(body).length

    return { contentType, size }
  })

  const isRenderableContent = computed(() => {
    if (props.isRequest) return false

    if (!renderInfo.value) {
      return Boolean(props.content && !props.isRequest)
    }

    const contentType = renderInfo.value.contentType.toLowerCase()
    const { isRenderable } = isRenderableMediaType(contentType)

    return isRenderable ||
      contentType.includes('text/html') ||
      contentType.includes('application/xhtml') ||
      contentType.includes('text/xml') ||
      contentType.includes('application/xml') ||
      contentType.includes('text/css') ||
      contentType.includes('application/javascript') ||
      contentType.includes('text/javascript') ||
      contentType.includes('text/plain') ||
      contentType.includes('application/json')
  })

  const isImageContent = computed(() => {
    if (!renderInfo.value) return false
    const contentType = renderInfo.value.contentType.toLowerCase()
    const { isRenderable, mediaType } = isRenderableMediaType(contentType)
    return isRenderable && mediaType === 'image'
  })

  const isVideoContent = computed(() => {
    if (!renderInfo.value) return false
    const contentType = renderInfo.value.contentType.toLowerCase()
    const { isRenderable, mediaType } = isRenderableMediaType(contentType)
    return isRenderable && mediaType === 'video'
  })

  const isAudioContent = computed(() => {
    if (!renderInfo.value) return false
    const contentType = renderInfo.value.contentType.toLowerCase()
    const { isRenderable, mediaType } = isRenderableMediaType(contentType)
    return isRenderable && mediaType === 'audio'
  })

  const isPdfContent = computed(() => {
    if (!renderInfo.value) return false
    const contentType = renderInfo.value.contentType.toLowerCase()
    const { isRenderable, mediaType } = isRenderableMediaType(contentType)
    return isRenderable && mediaType === 'pdf'
  })

  const isHtmlContent = computed(() => {
    if (!renderInfo.value) return false
    const contentType = renderInfo.value.contentType.toLowerCase()
    return contentType.includes('text/html') ||
      contentType.includes('application/xhtml') ||
      contentType.includes('text/xml') ||
      contentType.includes('application/xml')
  })

  /** 是否存在可视化预览（请求报文与纯文本/JSON 等不进入预览分支） */
  const hasPreview = computed(() =>
    !props.isRequest &&
    (isImageContent.value || isVideoContent.value || isAudioContent.value || isPdfContent.value || isHtmlContent.value)
  )

  const responseBody = computed(() => {
    if (props.rawBody) {
      return processResponseBodyDecoding(props.rawBody, props.contentType)
    }

    if (!props.content) return ''

    const lines = props.content.split('\n')
    let bodyStartIndex = -1

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() === '') {
        bodyStartIndex = i + 1
        break
      }
    }

    if (bodyStartIndex >= 0 && bodyStartIndex < lines.length) {
      const bodyLines = lines.slice(bodyStartIndex)

      if (bodyLines.length === 1 && /^[A-Za-z0-9+/]*={0,2}$/.test(bodyLines[0].trim())) {
        return bodyLines[0]
      }
      const rawBody = bodyLines.join('\n')
      return processResponseBodyDecoding(rawBody, props.contentType)
    }

    return processResponseBodyDecoding(props.content, props.contentType)
  })

  const sanitizedContent = computed(() => {
    if (!isRenderableContent.value) return ''

    let content = responseBody.value
    if (!content) return ''

    const contentType = renderInfo.value?.contentType?.toLowerCase() || ''
    const isPlainText = isPlainTextContentType(contentType)

    if (isPlainText) {
      const escapedContent = escapeHtml(content)
      return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>body{margin:0;padding:16px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:1.4;}pre{margin:0;white-space:pre-wrap;word-break:break-all;}</style>
</head>
<body>
  <pre class="http-message">${escapedContent}</pre>
</body>
</html>`
    }

    // 对于 HTML 内容，进行基本的 XSS 防护：剥离脚本块、javascript: 与内联事件
    content = content.replace(SCRIPT_BLOCK_RE, '')
    content = content.replace(/javascript:/gi, '')
    content = content.replace(/on\w+\s*=/gi, '')

    return content
  })

  const removedScriptCount = computed(() => {
    if (!isRenderableContent.value || !responseBody.value) return 0
    const contentType = renderInfo.value?.contentType?.toLowerCase() || ''
    if (isPlainTextContentType(contentType)) return 0
    return responseBody.value.match(SCRIPT_BLOCK_RE)?.length ?? 0
  })

  const lineCount = computed(() => responseBody.value.split('\n').length)
  const charCount = computed(() => responseBody.value.length)

  const highlightedSource = computed(() => {
    const content = responseBody.value
    const language = detectBodyLanguage(renderInfo.value?.contentType ?? null)
    if (!language || content.length > BODY_SYNTAX_MAX_BYTES) {
      return escapeHtml(content)
    }
    return tokensToHtml(content, tokenizeBody(content, language, 0))
  })

  const mediaDataUrl = computed(() => {
    if (!isImageContent.value && !isVideoContent.value && !isAudioContent.value && !isPdfContent.value) {
      return ''
    }

    const contentType = renderInfo.value?.contentType || 'image/png'
    const body = responseBody.value

    if (body.startsWith('data:')) return body

    try {
      if (/^[A-Za-z0-9+/]*={0,2}$/.test(body.trim())) {
        return `data:${contentType};base64,${body}`
      }
      console.warn('[GHttpRenderView] media body is not valid base64')
      return ''
    } catch (error) {
      console.warn('[GHttpRenderView] media data url parse failed:', error)
      return ''
    }
  })

  return {
    renderInfo,
    isRenderableContent,
    hasPreview,
    isImageContent,
    isVideoContent,
    isAudioContent,
    isPdfContent,
    isHtmlContent,
    responseBody,
    sanitizedContent,
    removedScriptCount,
    lineCount,
    charCount,
    highlightedSource,
    mediaDataUrl
  }
}
