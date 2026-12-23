import { scanCLike } from './scanCLike'
import type { CodeToken } from './tokens'

const JS_KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
  'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'from', 'function', 'get', 'if',
  'import', 'in', 'instanceof', 'let', 'new', 'of', 'return', 'set', 'static', 'super', 'switch',
  'this', 'throw', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield',
  'abstract', 'as', 'declare', 'enum', 'implements', 'interface', 'namespace', 'private', 'protected',
  'public', 'readonly', 'type', 'keyof', 'infer', 'satisfies', 'override'
])

const JS_CONSTANTS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'])

export function scanJavaScript(code: string): CodeToken[] {
  return scanCLike(code, {
    keywords: JS_KEYWORDS,
    constants: JS_CONSTANTS,
    regexLiterals: true,
    singleQuoteStrings: true,
    backtickStrings: true,
    backtickEscapes: true
  })
}
