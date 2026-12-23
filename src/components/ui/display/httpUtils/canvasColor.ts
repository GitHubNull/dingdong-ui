/**
 * Canvas 2D fillStyle/strokeStyle 不解析 CSS var()，统一把 rgb(var(--c-*, R G B) / A) 解析为具体颜色。
 */
export function canvasColor(color: string | undefined, fallback = 'rgb(55 65 81)'): string {
  if (!color) return fallback
  const match = color.match(/rgba?\(\s*var\(\s*--[\w-]+\s*,\s*([^)]+?)\s*\)\s*(\/\s*[\d.]+\s*)?\)/i)
  if (match) {
    const channels = match[1].trim().split(/[\s,/]+/).filter(Boolean).join(' ')
    return match[2] ? `rgb(${channels} / ${match[2].replace('/', '').trim()})` : `rgb(${channels})`
  }
  if (color.includes('var(')) return fallback
  return color
}
