import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useHttpRenderData } from './useHttpRenderData'
import { escapeHtml, formatSize } from './renderUtils'

export interface HttpRenderServices {
  saveFile?: (content: string, filename: string, mime: string) => Promise<void> | void
  copyText?: (text: string) => Promise<void> | void
}

export interface HttpRenderFontSettings {
  family?: string
  size?: number
  lineHeight?: number
}

export interface HttpRenderViewProps {
  content: string
  rawBody?: string
  contentType?: string
  headers?: Record<string, string>
  isRequest?: boolean
  fontSettings?: HttpRenderFontSettings | null
  services?: HttpRenderServices
}

const EXT_BY_MIME: Record<string, string> = {
  'text/html': 'html',
  'application/xhtml+xml': 'html',
  'text/xml': 'xml',
  'application/xml': 'xml',
  'application/json': 'json',
  'text/css': 'css',
  'application/javascript': 'js',
  'text/javascript': 'js',
  'text/plain': 'txt',
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/x-icon': 'ico',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/ogg': 'ogv',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/flac': 'flac'
}

function extensionFor(mime: string): string {
  const base = mime.split(';', 1)[0].trim().toLowerCase()
  if (EXT_BY_MIME[base]) return EXT_BY_MIME[base]
  const slash = base.indexOf('/')
  if (slash > 0) {
    const sub = base.slice(slash + 1).split('+')[0].replace(/^x-/, '')
    if (/^[a-z0-9]{1,8}$/.test(sub)) return sub
  }
  return 'txt'
}

function browserDownload(content: string, filename: string, mime: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('browser download is not supported')
  }
  const blob = new Blob([content], { type: mime || 'text/plain' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body?.appendChild(anchor)
  anchor.click()
  if (anchor.parentNode) anchor.parentNode.removeChild(anchor)
  URL.revokeObjectURL(url)
}

/**
 * GHttpRenderView 状态与动作层：视图模式、缩放、刷新、新标签打开、
 * 保存/复制（优先注入的 services，浏览器兜底）、字体 CSS 变量与源码滚动。
 */
export function useHttpRenderView(props: HttpRenderViewProps) {
  const { t } = useI18n()

  const viewMode = ref<'iframe' | 'source'>('iframe')
  const showLineNumbers = ref(true)
  const wordWrap = ref(false)
  const zoomLevel = ref(1)
  const pdfLoadError = ref(false)
  const renderKey = ref(0)
  const previewFrame = ref<HTMLIFrameElement>()
  const sourcePre = ref<HTMLElement>()

  const {
    renderInfo,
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
  } = useHttpRenderData(props)

  const rootStyle = computed<Record<string, string> | undefined>(() => {
    const settings = props.fontSettings
    if (!settings) return undefined
    const style: Record<string, string> = {}
    if (settings.family) style['--g-render-font-family'] = settings.family
    const size = typeof settings.size === 'number' && Number.isFinite(settings.size) ? settings.size : undefined
    if (size) style['--g-render-font-size'] = `${size}px`
    const lineHeight = typeof settings.lineHeight === 'number' && Number.isFinite(settings.lineHeight)
      ? settings.lineHeight
      : undefined
    if (lineHeight !== undefined) {
      const px = lineHeight <= 4 ? Math.round((size ?? 13) * lineHeight) : Math.round(lineHeight)
      style['--g-render-line-height'] = `${Math.max(1, px)}px`
    }
    return Object.keys(style).length > 0 ? style : undefined
  })

  const sourceLineHeight = computed(() => {
    const settings = props.fontSettings
    if (settings?.lineHeight) {
      return settings.lineHeight <= 4
        ? Math.round((settings.size ?? 13) * settings.lineHeight)
        : Math.round(settings.lineHeight)
    }
    return 20
  })

  function getInitialViewMode(): 'iframe' | 'source' {
    if (props.isRequest) return 'source'
    if (!hasPreview.value) return 'source'
    return 'iframe'
  }

  function refreshRender(): void {
    const frame = previewFrame.value
    if (frame?.contentWindow?.location) {
      try {
        frame.contentWindow.location.reload()
        return
      } catch {
        // 非真实浏览器环境降级为重建预览节点
      }
    }
    renderKey.value += 1
  }

  function writeDocument(html: string): void {
    const newWindow = window.open('', '_blank')
    if (!newWindow) return
    newWindow.document.write(html)
    newWindow.document.close()
  }

  function openInNewTab(): void {
    if (isHtmlContent.value) {
      writeDocument(sanitizedContent.value)
      return
    }
    if (mediaDataUrl.value) {
      window.open(mediaDataUrl.value, '_blank', 'noopener,noreferrer')
      return
    }
    const body = escapeHtml(responseBody.value)
    writeDocument(
      `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body><pre>${body}</pre></body></html>`
    )
  }

  async function saveAsFile(): Promise<void> {
    const mime = renderInfo.value?.contentType || 'text/plain'
    const filename = `response-${Date.now()}.${extensionFor(mime)}`
    const content = responseBody.value
    try {
      if (props.services?.saveFile) {
        await props.services.saveFile(content, filename, mime)
        return
      }
      browserDownload(content, filename, mime)
    } catch (error) {
      console.warn('[GHttpRenderView] save file failed:', error)
    }
  }

  async function copySource(): Promise<void> {
    const text = responseBody.value
    try {
      if (props.services?.copyText) {
        await props.services.copyText(text)
        return
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      }
    } catch (error) {
      console.warn('[GHttpRenderView] copy source failed:', error)
    }
  }

  function toggleLineNumbers(): void {
    showLineNumbers.value = !showLineNumbers.value
  }

  function toggleWordWrap(): void {
    wordWrap.value = !wordWrap.value
  }

  function onFrameLoad(): void {
    // 预览加载完成；保留钩子便于宿主调试
  }

  function onImageLoad(): void {
    // 图片加载完成
  }

  function onImageError(): void {
    console.warn('[GHttpRenderView] failed to load image')
  }

  function onMediaError(event: Event): void {
    console.warn('[GHttpRenderView] media load failed:', event)
  }

  function onPdfError(): void {
    pdfLoadError.value = true
  }

  function zoomIn(): void {
    zoomLevel.value = Math.min(zoomLevel.value * 1.2, 5)
  }

  function zoomOut(): void {
    zoomLevel.value = Math.max(zoomLevel.value / 1.2, 0.1)
  }

  function resetZoom(): void {
    zoomLevel.value = 1
  }

  function handleWheel(event: WheelEvent): void {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      if (event.deltaY > 0) zoomOut()
      else zoomIn()
    }
  }

  function scrollToLine(lineNumber: number): void {
    const el = sourcePre.value
    if (!el) return
    el.scrollTop = Math.max(0, (lineNumber - 1) * sourceLineHeight.value)
  }

  watch([hasPreview, () => props.isRequest], () => {
    const shouldUseSource = props.isRequest || !hasPreview.value
    if (shouldUseSource && viewMode.value === 'iframe') {
      viewMode.value = 'source'
    }
  })

  watch(
    () => [props.content, props.rawBody, props.contentType, props.isRequest],
    () => {
      pdfLoadError.value = false
      if (getInitialViewMode() === 'source' && viewMode.value === 'iframe') {
        viewMode.value = 'source'
      }
    },
    { immediate: true }
  )

  onMounted(() => {
    viewMode.value = getInitialViewMode()
  })

  return {
    t,
    formatSize,
    viewMode,
    showLineNumbers,
    wordWrap,
    zoomLevel,
    pdfLoadError,
    renderKey,
    previewFrame,
    sourcePre,
    renderInfo,
    hasPreview,
    isImageContent,
    isVideoContent,
    isAudioContent,
    isPdfContent,
    isHtmlContent,
    sanitizedContent,
    removedScriptCount,
    lineCount,
    charCount,
    highlightedSource,
    mediaDataUrl,
    rootStyle,
    refreshRender,
    openInNewTab,
    saveAsFile,
    copySource,
    toggleLineNumbers,
    toggleWordWrap,
    onFrameLoad,
    onImageLoad,
    onImageError,
    onMediaError,
    onPdfError,
    zoomIn,
    zoomOut,
    resetZoom,
    handleWheel,
    scrollToLine
  }
}
