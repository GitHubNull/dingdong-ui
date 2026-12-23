export const MINIMAP_VIEWBOX_WIDTH = 100
export const MINIMAP_PAD_UNITS = 4
export const MINIMAP_LINE_UNITS = 3
export const MINIMAP_MAX_COLUMNS = 96
const MINIMAP_MIN_LINE_PX = 2
const MINIMAP_MAX_LINE_PX = 8
const MINIMAP_MIN_VIEWPORT_PX = 10

export interface MinimapGeometry {
  viewBoxWidth: number
  viewBoxHeight: number
  contentHeight: number
  linePx: number
  padPx: number
  viewportTop: number
  viewportHeight: number
  scrollable: boolean
}

export function computeMinimapGeometry(
  lineCount: number,
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  availableHeight: number
): MinimapGeometry {
  const lines = Math.max(1, lineCount)
  const available = Math.max(0, availableHeight)
  const naturalLinePx = available > 0
    ? Math.min(MINIMAP_MAX_LINE_PX, Math.max(MINIMAP_MIN_LINE_PX, available / lines))
    : MINIMAP_MIN_LINE_PX * 2
  const naturalHeight = lines * naturalLinePx + MINIMAP_PAD_UNITS * 2
  const scale = available > 0 && naturalHeight > available ? available / naturalHeight : 1
  const contentHeight = Math.max(12, naturalHeight * scale)
  const linePx = naturalLinePx * scale
  const padPx = MINIMAP_PAD_UNITS * scale
  const viewBoxHeight = lines * MINIMAP_LINE_UNITS + MINIMAP_PAD_UNITS * 2

  const scrollable = scrollHeight > clientHeight && clientHeight > 0 && scrollHeight > 0
  let viewportTop = 0
  let viewportHeight = contentHeight
  if (scrollable) {
    const rawHeight = (clientHeight / scrollHeight) * contentHeight
    viewportHeight = Math.min(contentHeight, Math.max(MINIMAP_MIN_VIEWPORT_PX, rawHeight))
    const rawTop = (scrollTop / scrollHeight) * contentHeight
    viewportTop = Math.max(0, Math.min(contentHeight - viewportHeight, rawTop))
  }
  return {
    viewBoxWidth: MINIMAP_VIEWBOX_WIDTH,
    viewBoxHeight,
    contentHeight,
    linePx,
    padPx,
    viewportTop,
    viewportHeight,
    scrollable
  }
}

export function minimapScrollTopFromRatio(ratio: number, scrollHeight: number, clientHeight: number): number {
  const maxScroll = Math.max(0, scrollHeight - clientHeight)
  if (maxScroll <= 0) return 0
  const clamped = Math.max(0, Math.min(1, ratio))
  return Math.max(0, Math.min(maxScroll, clamped * scrollHeight - clientHeight / 2))
}

export function minimapScrollTopFromViewportTop(
  viewportTop: number,
  contentHeight: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - clientHeight)
  if (maxScroll <= 0 || contentHeight <= 0) return 0
  const ratio = Math.max(0, Math.min(1, viewportTop / contentHeight))
  return Math.max(0, Math.min(maxScroll, ratio * scrollHeight))
}
