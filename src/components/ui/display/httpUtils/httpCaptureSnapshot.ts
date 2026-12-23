import type { CodeEditorBookmark } from '../../types/form'
import type {
  HighlightLine,
  HttpHighlightRange,
  HttpMessageKind,
  HttpMessagePayload
} from './httpTypes'
import { tokenizeHttpMessage } from './httpTokenizer'
import { splitTokensToLines } from './httpHighlight'
import { computeLineStarts } from './httpTextHighlight'
import type { HttpCapturePane, HttpCanvasRenderOptions } from './httpCanvasRender'

export type HttpScreenshotScope = 'current' | 'request' | 'response' | 'horizontal' | 'vertical' | 'scroll'
export type HttpScreenshotCaptureMode = 'full' | 'visible'
export type HttpCaptureLayout = 'single' | 'horizontal' | 'vertical'

export interface PanelCaptureSnapshotHandle {
  resolvedView?: string
  getCaptureSlice?: (full: boolean) => { lines: HighlightLine[]; lineStarts: number[] }
  getCaptureMeta?: () => { fontSize: number; lineHeight: number; fontFamily: string; showLineNumbers: boolean }
}

export function decodePayloadText(payload: HttpMessagePayload | null | undefined): string {
  const c = payload?.content
  if (c === undefined || c === null) return ''
  if (typeof c === 'string') return c
  return new TextDecoder('utf-8', { fatal: false }).decode(c)
}

export function buildPaneForKind(args: {
  kind: HttpMessageKind
  title: string
  full: boolean
  handle?: PanelCaptureSnapshotHandle
  content: string
  highlights?: HttpHighlightRange[]
  bookmarks?: CodeEditorBookmark[]
}): HttpCapturePane & { __isBlank: boolean } {
  const { kind, title, full, handle, content, highlights, bookmarks } = args
  const meta = handle?.getCaptureMeta?.()
  const slice = handle?.getCaptureSlice?.(full)
  let lines: HighlightLine[]
  let lineStarts: number[]
  if (slice && slice.lines.length > 0) {
    lines = slice.lines
    lineStarts = slice.lineStarts
  } else {
    lines = splitTokensToLines(content, tokenizeHttpMessage(content, { kind }))
    lineStarts = computeLineStarts(lines.map(l => l.text))
  }
  const isBlank = lines.every(l => l.text.trim() === '')
  return {
    kind,
    title,
    lines: lines.map(l => ({ lineNumber: l.lineNumber, text: l.text, tokens: l.tokens })),
    lineStarts,
    fontSize: meta?.fontSize ?? 13,
    lineHeight: meta?.lineHeight ?? 20,
    fontFamily: meta?.fontFamily ?? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    showLineNumbers: meta?.showLineNumbers ?? true,
    highlights: highlights ?? [],
    bookmarks: bookmarks ?? [],
    __isBlank: isBlank
  }
}

export function resolveScopeKinds(
  scope: HttpScreenshotScope,
  activeKind: HttpMessageKind,
  panels: 'both' | 'request' | 'response',
  order: HttpMessageKind[]
): { kinds: HttpMessageKind[]; layout: HttpCaptureLayout } {
  if (scope === 'request') return { kinds: ['request'], layout: 'single' }
  if (scope === 'response') return { kinds: ['response'], layout: 'single' }
  if (scope === 'horizontal') {
    const kinds = panels === 'both' ? [...order] : [panels]
    return { kinds, layout: 'horizontal' }
  }
  if (scope === 'vertical' || scope === 'scroll') {
    const kinds = panels === 'both' ? [...order] : [panels]
    return { kinds, layout: 'vertical' }
  }
  return { kinds: [activeKind], layout: 'single' }
}

export function buildHttpCaptureOptions(args: {
  scope: HttpScreenshotScope
  mode: HttpScreenshotCaptureMode
  activeKind: HttpMessageKind
  panels: 'both' | 'request' | 'response'
  order: HttpMessageKind[]
  labels: { request: string; response: string }
  getHandle: (kind: HttpMessageKind) => PanelCaptureSnapshotHandle | undefined
  contentOf: (kind: HttpMessageKind) => string
  highlightsOf: (kind: HttpMessageKind) => HttpHighlightRange[]
  bookmarksOf: (kind: HttpMessageKind) => CodeEditorBookmark[]
}): HttpCanvasRenderOptions {
  const { scope, mode, activeKind, panels, order, labels } = args
  const full = mode === 'full'
  const { kinds, layout } = resolveScopeKinds(scope, activeKind, panels, order)
  const panes = kinds.map(kind => buildPaneForKind({
    kind,
    title: kinds.length > 1 ? labels[kind] : '',
    full,
    handle: args.getHandle(kind),
    content: args.contentOf(kind),
    highlights: args.highlightsOf(kind),
    bookmarks: args.bookmarksOf(kind)
  }))
  const nonBlank = panes.filter(p => !p.__isBlank)
  const kept = nonBlank.length > 0 ? nonBlank : panes
  const chosen = kept.map(p => {
    const { __isBlank: _omit, ...pane } = p
    return { ...pane, title: kept.length > 1 ? pane.title : '' }
  })
  const resolvedLayout: HttpCaptureLayout = chosen.length <= 1 ? 'single' : layout
  return { panes: chosen, layout: resolvedLayout }
}
