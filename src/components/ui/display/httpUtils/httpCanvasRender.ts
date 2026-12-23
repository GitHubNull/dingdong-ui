/**
 * HTTP 报文 Canvas 自绘渲染（纯 TS，无 Vue 依赖）：行号、软换行、选区背景、书签与语法高亮。
 */
import type { HttpHighlightRange, HttpMessageKind, HttpToken, HttpTokenType } from './httpTypes'
import type { CodeEditorBookmark } from '../../types/form'
import { canvasColor } from './canvasColor'
import {
  buildHttpCanvasLayoutPlan, defaultAdvanceOf, paneMetrics, type CharAdvance
} from './httpCanvasLayout'

export interface HttpCaptureLine {
  lineNumber: number; text: string; tokens: HttpToken[]
}

export interface HttpCapturePane {
  kind: HttpMessageKind
  title?: string
  lines: HttpCaptureLine[]
  lineStarts: number[]
  fontSize?: number
  lineHeight?: number
  fontFamily?: string
  showLineNumbers?: boolean
  highlights?: HttpHighlightRange[]
  bookmarks?: CodeEditorBookmark[]
}

export interface HttpCanvasRenderOptions {
  panes: HttpCapturePane[]
  layout: 'single' | 'horizontal' | 'vertical'
  maxContentWidth?: number
  minPaneWidth?: number
  gap?: number
  padding?: number
  headerHeight?: number
  scale?: number
}

export interface HttpCaptureWrappedRow {
  lineIndex: number
  lineNumber: number
  isWrapContinuation: boolean
  startCol: number; endCol: number
  /** 相对面板顶部的 y 偏移（含标题条） */
  y: number
}

export interface HttpCapturePaneLayout {
  paneIndex: number
  x: number
  y: number
  width: number
  height: number
  gutterWidth: number
  headerHeight: number
  rows: HttpCaptureWrappedRow[]
}

export interface HttpCanvasLayoutPlan {
  cssWidth: number
  cssHeight: number
  scale: number
  panes: HttpCapturePaneLayout[]
}

export interface HttpCanvasRenderResult {
  canvas: HTMLCanvasElement; width: number; height: number; scale: number
}

const DEFAULT_FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const MAX_CANVAS_SIZE = 16384

const ROW_BATCH_SIZE = 500

/** token 颜色与字重对齐 GHttpView.styles.css 248-269 行 fallback */
const TOKEN_STYLES: Record<HttpTokenType, { rgb: string; bold?: boolean }> = {
  method: { rgb: '124 58 237', bold: true },
  url: { rgb: '3 105 161' },
  protocol: { rgb: '107 114 128' },
  status: { rgb: '4 120 87', bold: true },
  'status-text': { rgb: '4 120 87' },
  'header-name': { rgb: '29 78 216' },
  'header-sep': { rgb: '107 114 128' },
  'header-value': { rgb: '55 65 81' },
  'json-key': { rgb: '159 18 57' },
  'json-string': { rgb: '4 120 87' },
  'json-number': { rgb: '180 83 9' },
  'json-literal': { rgb: '124 58 237' },
  'json-punct': { rgb: '107 114 128' },
  'xml-decl': { rgb: '107 114 128' },
  'xml-comment': { rgb: '156 163 175' },
  'xml-cdata': { rgb: '180 83 9' },
  'xml-tag': { rgb: '29 78 216' },
  'xml-attr-name': { rgb: '159 18 57' },
  'xml-attr-value': { rgb: '4 120 87' },
  'xml-text': { rgb: '55 65 81' },
  'body-text': { rgb: '55 65 81' },
  text: { rgb: '55 65 81' }
}

const DEFAULT_TEXT_STYLE = { rgb: '55 65 81', bold: false }

/** 纯函数：计算换行、面板尺寸与拼接位置（不触碰 DOM/Canvas） */
export function computeHttpCanvasLayout(
  options: HttpCanvasRenderOptions,
  advanceOf?: (char: string, fontSize: number) => number
): HttpCanvasLayoutPlan {
  return buildHttpCanvasLayoutPlan(options, () => advanceOf ?? defaultAdvanceOf)
}

function rowPrefixWidths(text: string, startCol: number, endCol: number, fontSize: number, advance: CharAdvance): number[] {
  const widths = new Array<number>(endCol - startCol + 1)
  widths[0] = 0
  let acc = 0
  let i = startCol
  let k = 1
  while (i < endCol) {
    const cp = text.codePointAt(i)!
    const ch = String.fromCodePoint(cp)
    acc += advance(ch, fontSize)
    i += ch.length
    widths[k++] = acc
  }
  return widths
}

function drawHighlights(
  ctx: CanvasRenderingContext2D,
  highlights: HttpHighlightRange[] | undefined,
  lineStart: number,
  startCol: number,
  endCol: number,
  originX: number,
  baselineTop: number,
  lineHeight: number,
  prefixWidths: number[]
): void {
  if (!highlights || highlights.length === 0 || endCol <= startCol) return
  const rowStart = lineStart + startCol
  const rowEnd = lineStart + endCol
  const segments: Array<{ s: number; e: number; color: string }> = []
  const sorted = highlights
    .filter(h => h.end > rowStart && h.start < rowEnd)
    .slice()
    .sort((a, b) => a.start - b.start)
  for (const h of sorted) {
    const rawS = Math.max(h.start - lineStart, startCol)
    const e = Math.min(h.end - lineStart, endCol)
    const s = segments.length ? Math.max(rawS, segments[segments.length - 1].e) : rawS
    if (e <= s) continue
    segments.push({ s, e, color: canvasColor(h.color, 'rgb(254 240 138 / 0.8)') })
  }
  for (const seg of segments) {
    ctx.fillStyle = seg.color
    const x0 = originX + (prefixWidths[seg.s - startCol] ?? 0)
    const x1 = originX + (prefixWidths[seg.e - startCol] ?? 0)
    ctx.fillRect(x0, baselineTop, Math.max(1, x1 - x0), lineHeight)
  }
}

function drawRowText(
  ctx: CanvasRenderingContext2D,
  text: string,
  tokens: HttpToken[],
  row: HttpCaptureWrappedRow,
  originX: number,
  baselineY: number,
  fontSize: number,
  fontFamily: string,
  advance: CharAdvance
): void {
  const { startCol, endCol } = row
  if (endCol <= startCol) return
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  // 收集裁剪到本行区间的 token 片段，区间空隙用默认正文样式补齐
  const pieces: Array<{ s: number; e: number; type: HttpTokenType | null }> = []
  const sortedTokens = tokens
    .filter(t => t.end > startCol && t.start < endCol)
    .slice()
    .sort((a, b) => a.start - b.start)
  let cursor = startCol
  for (const t of sortedTokens) {
    const s = Math.max(startCol, t.start, cursor)
    const e = Math.min(endCol, t.end)
    if (e <= s) continue
    if (s > cursor) pieces.push({ s: cursor, e: s, type: null })
    pieces.push({ s, e, type: t.type })
    cursor = e
  }
  if (cursor < endCol) pieces.push({ s: cursor, e: endCol, type: null })

  let x = originX
  for (const piece of mergeAdjacentPieces(pieces)) {
    const style = piece.type ? TOKEN_STYLES[piece.type] ?? DEFAULT_TEXT_STYLE : DEFAULT_TEXT_STYLE
    ctx.font = `${style.bold ? '600 ' : ''}${fontSize}px ${fontFamily}`
    ctx.fillStyle = `rgb(${style.rgb})`
    // 相邻同样式片段合并成一段绘制，x 仍按逐字 advance 推进以保证对齐
    let segText = ''
    let nextX = x
    for (let i = piece.s; i < piece.e; ) {
      const cp = text.codePointAt(i)!
      const ch = String.fromCodePoint(cp)
      segText += ch
      nextX += advance(ch, fontSize)
      i += ch.length
    }
    ctx.fillText(segText, x, baselineY)
    x = nextX
  }
}

function mergeAdjacentPieces(pieces: Array<{ s: number; e: number; type: HttpTokenType | null }>) {
  const merged: typeof pieces = []
  for (const p of pieces) {
    const prev = merged[merged.length - 1]
    const prevStyle = prev?.type ? TOKEN_STYLES[prev.type] : DEFAULT_TEXT_STYLE
    const curStyle = p.type ? TOKEN_STYLES[p.type] : DEFAULT_TEXT_STYLE
    if (prev && prevStyle === curStyle && prev.e === p.s) prev.e = p.e
    else merged.push({ ...p })
  }
  return merged
}

function makeMeasuredAdvance(pane: HttpCapturePane, cache: Map<string, number>, ctx: CanvasRenderingContext2D | null): CharAdvance {
  const fontFamily = pane.fontFamily ?? DEFAULT_FONT_FAMILY
  return (char, fontSize) => {
    const key = `${fontFamily}|${fontSize}|${char}`
    const hit = cache.get(key)
    if (hit !== undefined) return hit
    let width = defaultAdvanceOf(char, fontSize)
    if (ctx && typeof ctx.measureText === 'function') {
      ctx.font = `${fontSize}px ${fontFamily}`
      const measured = ctx.measureText(char)?.width
      if (typeof measured === 'number' && measured > 0) width = measured
    }
    cache.set(key, width)
    return width
  }
}

export function renderHttpMessagesToCanvas(
  options: HttpCanvasRenderOptions,
  doc?: Document
): HttpCanvasRenderResult {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : undefined)
  if (!targetDoc) throw new Error('renderHttpMessagesToCanvas requires a Document')
  const canvas = targetDoc.createElement('canvas')
  const ctx = canvas.getContext('2d')

  // 有可用 measureText 时优先测真实字宽，按 fontFamily+fontSize+char 缓存
  const measureCache = new Map<string, number>()
  const plan = buildHttpCanvasLayoutPlan(options, pane => makeMeasuredAdvance(pane, measureCache, ctx))

  const pixelWidth = Math.min(MAX_CANVAS_SIZE, Math.max(1, Math.round(plan.cssWidth * plan.scale)))
  const pixelHeight = Math.min(MAX_CANVAS_SIZE, Math.max(1, Math.round(plan.cssHeight * plan.scale)))
  canvas.width = pixelWidth
  canvas.height = pixelHeight

  if (ctx) {
    if (typeof ctx.scale === 'function') ctx.scale(plan.scale, plan.scale)
    ctx.fillStyle = 'rgb(255 255 255)'
    ctx.fillRect(0, 0, plan.cssWidth, plan.cssHeight)

    for (const paneLayout of plan.panes) {
      const pane = options.panes[paneLayout.paneIndex]
      if (!pane) continue
      const { fontSize, lineHeight, fontFamily } = paneMetrics(pane)
      const advance = makeMeasuredAdvance(pane, measureCache, ctx)
      const headerH = paneLayout.headerHeight
      const gutterWidth = paneLayout.gutterWidth
      const contentOriginX = paneLayout.x + gutterWidth

      // 面板外框与底色
      ctx.fillStyle = 'rgb(255 255 255)'
      ctx.fillRect(paneLayout.x, paneLayout.y, paneLayout.width, paneLayout.height)
      ctx.strokeStyle = 'rgb(209 213 219)'
      ctx.lineWidth = 1
      ctx.strokeRect(paneLayout.x, paneLayout.y, paneLayout.width, paneLayout.height)

      // 标题条
      if (pane.title) {
        ctx.fillStyle = 'rgb(249 250 251)'
        ctx.fillRect(paneLayout.x, paneLayout.y, paneLayout.width, headerH)
        ctx.fillStyle = pane.kind === 'request' ? 'rgb(59 130 246)' : 'rgb(34 197 94)'
        ctx.fillRect(paneLayout.x + 10, paneLayout.y + headerH / 2 - 4, 8, 8)
        ctx.font = `600 ${fontSize}px ${fontFamily}`
        ctx.fillStyle = 'rgb(55 65 81)'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(pane.title, paneLayout.x + 24, paneLayout.y + headerH / 2)
        ctx.fillStyle = 'rgb(229 231 235)'
        ctx.fillRect(paneLayout.x, paneLayout.y + headerH - 1, paneLayout.width, 1)
      }

      // 行号槽背景与右边框
      if (gutterWidth > 0) {
        const bodyTop = paneLayout.y + headerH
        const bodyHeight = paneLayout.height - headerH - 8
        ctx.fillStyle = 'rgb(249 250 251)'
        ctx.fillRect(paneLayout.x, bodyTop, gutterWidth, bodyHeight)
        ctx.fillStyle = 'rgb(229 231 235)'
        ctx.fillRect(paneLayout.x + gutterWidth - 1, bodyTop, 1, bodyHeight)
      }

      const bookmarkByLine = new Map<number, CodeEditorBookmark>()
      for (const b of pane.bookmarks ?? []) bookmarkByLine.set(b.line, b)

      // 行首规范偏移兜底（未传 lineStarts 时按换行符 1 字符累加）
      const fallbackStarts: number[] = []
      let runningOffset = 0
      for (const l of pane.lines) {
        fallbackStarts.push(runningOffset)
        runningOffset += (l.text ?? '').length + 1
      }

      // 按批分块绘制行（复用字宽缓存）
      for (let batchStart = 0; batchStart < paneLayout.rows.length; batchStart += ROW_BATCH_SIZE) {
        const batchEnd = Math.min(paneLayout.rows.length, batchStart + ROW_BATCH_SIZE)
        for (let i = batchStart; i < batchEnd; i++) {
          const row = paneLayout.rows[i]
          const line = pane.lines[row.lineIndex]
          if (!line) continue
          const rowTop = paneLayout.y + row.y
          const textBaselineY = rowTop + lineHeight / 2
          const prefixWidths = rowPrefixWidths(line.text, row.startCol, row.endCol, fontSize, advance)

          if (row.endCol > row.startCol) {
            drawHighlights(
              ctx,
              pane.highlights,
              pane.lineStarts?.[row.lineIndex] ?? fallbackStarts[row.lineIndex] ?? 0,
              row.startCol,
              row.endCol,
              contentOriginX,
              rowTop,
              lineHeight,
              prefixWidths
            )
          }

          const bookmark = bookmarkByLine.get(row.lineNumber)
          if (bookmark && !row.isWrapContinuation) {
            ctx.fillStyle = canvasColor(bookmark.color, 'rgb(59 130 246)')
            ctx.fillRect(paneLayout.x, rowTop, 3, lineHeight)
          }

          drawRowText(
            ctx, line.text, line.tokens ?? [], row, contentOriginX, textBaselineY, fontSize, fontFamily, advance
          )

          if (gutterWidth > 0 && !row.isWrapContinuation) {
            ctx.font = `${fontSize}px ${fontFamily}`
            ctx.fillStyle = 'rgb(156 163 175)'
            ctx.textAlign = 'right'
            ctx.textBaseline = 'middle'
            ctx.fillText(String(row.lineNumber), paneLayout.x + gutterWidth - 6, textBaselineY)
          }
        }
      }
    }
  }

  return { canvas, width: pixelWidth, height: pixelHeight, scale: plan.scale }
}
