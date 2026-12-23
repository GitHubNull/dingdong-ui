export type TokenType =
  | 'keyword'
  | 'string'
  | 'number'
  | 'comment'
  | 'tag'
  | 'attr'
  | 'property'
  | 'selector'
  | 'function'
  | 'boolean'
  | 'operator'
  | 'punctuation'
  | 'meta'
  | 'variable'
  | 'regexp'

export interface CodeToken {
  start: number
  end: number
  type: TokenType
}

export function normalizeLanguage(language: string | undefined): string {
  const value = (language || 'text').trim().toLowerCase()
  switch (value) {
    case 'js':
    case 'javascript':
    case 'ts':
    case 'typescript':
    case 'jsx':
    case 'tsx':
      return 'js'
    case 'css':
    case 'scss':
    case 'less':
      return 'css'
    case 'html':
    case 'htm':
      return 'html'
    case 'vue':
    case 'vue3':
    case 'sfc':
      return 'vue'
    case 'go':
    case 'golang':
      return 'go'
    case 'py':
    case 'python':
      return 'python'
    case 'json':
      return 'json'
    case 'http':
    case 'http-message':
    case 'httpmessage':
      return 'http'
    case 'xml':
    case 'svg':
      return 'xml'
    default:
      return 'text'
  }
}
