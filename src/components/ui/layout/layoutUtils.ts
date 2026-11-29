export const CSS_LENGTH_RE = /^(?:0|(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%|vw|vh|vmin|vmax|ch|ex|cm|mm|in|pt|pc))$/i

export function normalizeCssLength(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed && CSS_LENGTH_RE.test(trimmed) ? trimmed : fallback
}

export function isValidCols(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12
}