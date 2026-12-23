import type {
  HttpCanvasLayoutPlan, HttpCanvasRenderOptions, HttpCapturePane,
  HttpCapturePaneLayout, HttpCaptureWrappedRow
} from './httpCanvasRender'

export type CharAdvance = (char: string, fontSize: number) => number

const DEFAULT_FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const MAX_CANVAS_SIZE = 16384

export function defaultAdvanceOf(char: string, fontSize: number): number {
  const cp = char.codePointAt(0) ?? 0
  const fullWidth = cp > 0x2e80 && !(cp >= 0xff61 && cp <= 0xff9f)
  return fullWidth ? fontSize : fontSize * 0.6
}

export function paneMetrics(pane: HttpCapturePane) {
  const fontSize = pane.fontSize ?? 13
  return {
    fontSize,
    lineHeight: pane.lineHeight ?? Math.round(fontSize * 1.54),
    fontFamily: pane.fontFamily ?? DEFAULT_FONT_FAMILY
  }
}

export function computePaneLayout(
  pane: HttpCapturePane,
  paneIndex: number,
  options: HttpCanvasRenderOptions,
  advance: CharAdvance,
  targetPaneWidth?: number
): HttpCapturePaneLayout {
  const { fontSize, lineHeight } = paneMetrics(pane)
  const headerH = pane.title ? (options.headerHeight ?? 28) : 0
  const showGutter = pane.showLineNumbers !== false
  const lines = pane.lines ?? []
  let maxLineNumber = 1
  for (const line of lines) maxLineNumber = Math.max(maxLineNumber, line.lineNumber || 1)
  const gutterWidth = showGutter ? Math.max(2, String(maxLineNumber).length) * (fontSize * 0.6) + 20 : 0
  const maxContentWidth = targetPaneWidth !== undefined
    ? Math.max(60, targetPaneWidth - gutterWidth - 8)
    : Math.max(60, options.maxContentWidth ?? 960)

  const rows: HttpCaptureWrappedRow[] = []
  let maxUnwrappedWidth = 0
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const text = lines[lineIndex].text ?? ''
    const lineNumber = lines[lineIndex].lineNumber
    if (text.length === 0) {
      rows.push({ lineIndex, lineNumber, isWrapContinuation: false, startCol: 0, endCol: 0, y: 0 })
      continue
    }
    let fullWidth = 0
    for (let i = 0; i < text.length; ) {
      const ch = String.fromCodePoint(text.codePointAt(i)!)
      fullWidth += advance(ch, fontSize)
      i += ch.length
    }
    if (fullWidth > maxUnwrappedWidth) maxUnwrappedWidth = fullWidth

    let col = 0
    let part = 0
    while (col < text.length) {
      let accWidth = 0
      let next = col
      while (next < text.length) {
        const ch = String.fromCodePoint(text.codePointAt(next)!)
        const w = advance(ch, fontSize)
        if (accWidth + w > maxContentWidth && next > col) break
        accWidth += w
        next += ch.length
      }
      rows.push({ lineIndex, lineNumber, isWrapContinuation: part > 0, startCol: col, endCol: next, y: 0 })
      col = next
      part++
    }
  }
  if (rows.length === 0) {
    rows.push({ lineIndex: 0, lineNumber: 1, isWrapContinuation: false, startCol: 0, endCol: 0, y: 0 })
  }
  for (let i = 0; i < rows.length; i++) rows[i].y = headerH + i * lineHeight

  const contentWidth = targetPaneWidth !== undefined
    ? Math.max(60, targetPaneWidth - gutterWidth - 8)
    : Math.min(maxContentWidth, Math.max(120, maxUnwrappedWidth))
  const width = targetPaneWidth !== undefined
    ? targetPaneWidth
    : Math.max(options.minPaneWidth ?? 420, Math.ceil(gutterWidth + contentWidth + 8))
  const height = headerH + rows.length * lineHeight + 8
  return { paneIndex, x: 0, y: 0, width, height, gutterWidth, headerHeight: headerH, rows }
}

export function buildHttpCanvasLayoutPlan(
  options: HttpCanvasRenderOptions,
  makeAdvance: (pane: HttpCapturePane) => CharAdvance
): HttpCanvasLayoutPlan {
  const padding = options.padding ?? 16
  const gap = options.gap ?? 20
  const sourcePanes = options.panes ?? []
  const selectedPanes = options.layout === 'single' ? sourcePanes.slice(0, 1) : sourcePanes
  let paneLayouts = selectedPanes.map((pane, idx) => computePaneLayout(pane, idx, options, makeAdvance(pane)))

  let cssWidth = 2 * padding
  let cssHeight = 2 * padding
  if (options.layout === 'horizontal') {
    // 左右拼接：统一列宽重算换行，外框卡片等高（短内容侧以面板底色铺满）
    const targetWidth = paneLayouts.reduce((m, pl) => Math.max(m, pl.width), 0)
    paneLayouts = selectedPanes.map((pane, idx) => computePaneLayout(pane, idx, options, makeAdvance(pane), targetWidth))
    const maxH = paneLayouts.reduce((m, pl) => Math.max(m, pl.height), 0)
    let cursorX = padding
    for (const pl of paneLayouts) {
      pl.x = cursorX
      pl.y = padding
      pl.height = maxH
      cursorX += pl.width + gap
    }
    cssWidth = (paneLayouts.length ? cursorX - gap : padding) + padding
    cssHeight = (paneLayouts.length ? maxH : 0) + 2 * padding
  } else {
    // 上下拼接：严格等宽（统一列宽重算换行），高度按各自行数自然伸缩
    if (options.layout === 'vertical' && paneLayouts.length) {
      const targetWidth = paneLayouts.reduce((m, pl) => Math.max(m, pl.width), 0)
      paneLayouts = selectedPanes.map((pane, idx) => computePaneLayout(pane, idx, options, makeAdvance(pane), targetWidth))
    }
    let cursorY = padding
    let maxW = 0
    for (const pl of paneLayouts) {
      pl.x = padding
      pl.y = cursorY
      cursorY += pl.height + gap
      if (pl.width > maxW) maxW = pl.width
    }
    cssWidth = maxW + 2 * padding
    cssHeight = (paneLayouts.length ? cursorY - gap : padding) + padding
  }
  cssWidth = Math.max(1, cssWidth)
  cssHeight = Math.max(1, cssHeight)

  const initialScale = options.scale && options.scale > 0 ? options.scale : 1
  const scale = Math.min(initialScale, MAX_CANVAS_SIZE / cssWidth, MAX_CANVAS_SIZE / cssHeight)
  return { cssWidth, cssHeight, scale, panes: paneLayouts }
}
