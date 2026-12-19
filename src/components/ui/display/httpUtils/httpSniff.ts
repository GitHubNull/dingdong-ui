/**
 * 内容类型嗅探：显式 contentType > headers Content-Type > 内容探测。
 */
import type { HttpViewMode, SniffedContentType } from './httpTypes'

export interface SniffResult {
  type: SniffedContentType
  /** 自动模式下的建议视图 */
  suggestedView: HttpViewMode
}

const JSON_CT = /(^|[/+.\-])json\b/i
const XML_CT = /(^|[/+.\-])xml\b/i
const HTML_CT = /text\/html/i

function looksBinary(text: string): boolean {
  const sample = text.slice(0, 512)
  if (sample.length === 0) return false
  let control = 0
  for (let i = 0; i < sample.length; i++) {
    const code = sample.charCodeAt(i)
    // 允许 \t \n \r，其余 C0 控制字符与 NUL 视为二进制特征
    if (code === 0 || (code < 32 && code !== 9 && code !== 10 && code !== 13)) control++
  }
  return control > 0 && control / sample.length > 0.1
}

function looksJson(text: string): boolean {
  const t = text.replace(/^﻿/, '').trimStart()
  if (!t.startsWith('{') && !t.startsWith('[')) return false
  try {
    JSON.parse(t)
    return true
  } catch {
    return false
  }
}

function looksHtml(text: string): boolean {
  const t = text.trimStart().toLowerCase()
  return t.startsWith('<!doctype html') || t.startsWith('<html') || /<body[\s>]/.test(t)
}

function looksXml(text: string): boolean {
  const t = text.replace(/^﻿/, '').trimStart()
  if (!t.startsWith('<')) return false
  if (looksHtml(t)) return false
  // 需要一个形如 <tag ...> 的开标签特征
  return /^<\?xml[\s?]/i.test(t) || /^<[a-zA-Z_][\w.:-]*(\s[^<>]*)?>/.test(t)
}

/** 从 headers 段提取 Content-Type */
export function extractContentType(headersText: string): string | undefined {
  const line = headersText.split('\n').find(l => /^content-type\s*:/i.test(l))
  if (!line) return undefined
  return line.slice(line.indexOf(':') + 1).trim()
}

export function sniffContentType(content: string, explicitContentType?: string): SniffResult {
  const { head, body } = splitForSniff(content)
  const ct = explicitContentType ?? extractContentType(head)

  if (ct) {
    if (JSON_CT.test(ct)) return { type: 'json', suggestedView: 'pretty' }
    if (HTML_CT.test(ct)) return { type: 'html', suggestedView: 'render' }
    if (XML_CT.test(ct)) return { type: 'xml', suggestedView: 'pretty' }
    // header 已声明但未识别类型：尊重 header，仅区分二进制/文本
    const probe = body.length > 0 ? body : ''
    return looksBinary(probe) ? { type: 'binary', suggestedView: 'hex' } : { type: 'text', suggestedView: 'raw' }
  }

  const probe = body.length > 0 ? body : content
  if (looksBinary(probe)) return { type: 'binary', suggestedView: 'hex' }
  if (looksJson(probe)) return { type: 'json', suggestedView: 'pretty' }
  if (looksHtml(probe)) return { type: 'html', suggestedView: 'render' }
  if (looksXml(probe)) return { type: 'xml', suggestedView: 'pretty' }
  return { type: 'text', suggestedView: 'raw' }
}

function splitForSniff(content: string): { head: string; body: string } {
  const crlf = content.indexOf('\r\n\r\n')
  const lf = content.indexOf('\n\n')
  if (crlf === -1 && lf === -1) return { head: content, body: '' }
  if (crlf !== -1 && (lf === -1 || crlf <= lf)) {
    return { head: content.slice(0, crlf), body: content.slice(crlf + 4) }
  }
  return { head: content.slice(0, lf), body: content.slice(lf + 2) }
}
