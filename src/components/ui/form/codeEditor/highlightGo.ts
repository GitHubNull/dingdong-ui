import { scanCLike } from './scanCLike'
import type { CodeToken } from './tokens'

const GO_KEYWORDS = new Set([
  'break', 'case', 'chan', 'const', 'continue', 'default', 'defer', 'else', 'fallthrough', 'for',
  'func', 'go', 'goto', 'if', 'import', 'interface', 'map', 'package', 'range', 'return', 'select',
  'struct', 'switch', 'type', 'var'
])

const GO_CONSTANTS = new Set(['true', 'false', 'nil', 'iota'])

export function scanGo(code: string): CodeToken[] {
  return scanCLike(code, {
    keywords: GO_KEYWORDS,
    constants: GO_CONSTANTS,
    singleQuoteStrings: true,
    backtickStrings: true,
    backtickEscapes: false
  })
}
