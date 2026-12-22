import { splitHeadBody } from './httpTokenizer'

export interface HttpMessageParts {
  body: string
  headers: Record<string, string>
  contentType: string
}

/** 从完整 HTTP 报文文本中拆出 body、小写化响应头与 content-type */
export function parseHttpMessageParts(content: string): HttpMessageParts {
  const { head, body } = splitHeadBody(content)
  const headers: Record<string, string> = {}
  const lines = head.split(/\r?\n/)
  for (const line of lines.slice(1)) {
    const idx = line.indexOf(':')
    if (idx > 0) headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim()
  }
  return { body, headers, contentType: headers['content-type'] ?? '' }
}
