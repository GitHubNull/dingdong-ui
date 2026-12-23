import { ref } from 'vue'
import type { CodeEditorBookmark } from '../../types/form'
import type { ExportFormat } from '../GHttpMessageToolbar.vue'
import { renderHttpMessagesToCanvas } from '../httpUtils/httpCanvasRender'
import { canvasToDataUrl, copyCanvasPng } from '../httpUtils/httpCanvasExport'
import {
  buildHttpCaptureOptions,
  type HttpScreenshotCaptureMode,
  type HttpScreenshotScope,
  type PanelCaptureSnapshotHandle
} from '../httpUtils/httpCaptureSnapshot'
import type { HttpHighlightRange, HttpMessageKind } from '../httpUtils/httpTypes'
import type { ViewerPanels } from '../httpUtils/httpViewerProps'

export interface HttpViewerScreenshotOptions {
  builtinScreenshot: () => boolean
  panels: () => ViewerPanels
  order: () => HttpMessageKind[]
  activeKind: () => HttpMessageKind
  getHandle: (kind: HttpMessageKind) => PanelCaptureSnapshotHandle | undefined
  contentOf: (kind: HttpMessageKind) => string
  highlightsOf: (kind: HttpMessageKind) => HttpHighlightRange[]
  bookmarksOf: (kind: HttpMessageKind) => CodeEditorBookmark[]
  labels: () => { request: string; response: string }
  filenamePrefix: () => string
  copyBlob: () => ((blob: Blob) => Promise<boolean> | boolean) | undefined
  onCopied?: (success: boolean) => void
}

export function useHttpViewerScreenshot(opts: HttpViewerScreenshotOptions) {
  const open = ref(false)
  const image = ref<HTMLCanvasElement | null>(null)
  const filename = ref('http-message.png')

  function renderScopeCanvas(scope: HttpScreenshotScope, mode: HttpScreenshotCaptureMode): HTMLCanvasElement {
    const captureOpts = buildHttpCaptureOptions({
      scope,
      mode,
      activeKind: opts.activeKind(),
      panels: opts.panels(),
      order: opts.order(),
      labels: opts.labels(),
      getHandle: opts.getHandle,
      contentOf: opts.contentOf,
      highlightsOf: opts.highlightsOf,
      bookmarksOf: opts.bookmarksOf
    })
    return renderHttpMessagesToCanvas(captureOpts).canvas
  }

  function scopeForKind(kind: HttpMessageKind): HttpScreenshotScope {
    if (opts.panels() !== 'both') return 'current'
    return kind === 'request' ? 'request' : 'response'
  }

  function openScreenshot(scope: HttpScreenshotScope = 'current', mode: HttpScreenshotCaptureMode = 'full'): void {
    const canvas = renderScopeCanvas(scope, mode)
    image.value = canvas
    const prefix = opts.filenamePrefix().replace(/\.png$/i, '') || 'http-message'
    filename.value = `${prefix}-${scope}.png`
    open.value = true
  }

  async function captureScreenshot(
    scope: HttpScreenshotScope = 'current',
    mode: HttpScreenshotCaptureMode = 'full'
  ): Promise<string> {
    return canvasToDataUrl(renderScopeCanvas(scope, mode))
  }

  async function handleToolbarPngExport(kind: HttpMessageKind, format: ExportFormat): Promise<void> {
    if (!opts.builtinScreenshot()) return
    const scope = scopeForKind(kind)
    const mode: HttpScreenshotCaptureMode = format === 'visiblePng' || format === 'copyVisible' ? 'visible' : 'full'
    if (format === 'visiblePng' || format === 'fullPng') {
      openScreenshot(scope, mode)
      return
    }
    if (format === 'copyVisible' || format === 'copyFull') {
      const ok = await copyCanvasPng(renderScopeCanvas(scope, mode), opts.copyBlob())
      opts.onCopied?.(ok)
    }
  }

  return {
    screenshotOpen: open,
    screenshotImage: image,
    screenshotFilename: filename,
    openScreenshot,
    captureScreenshot,
    handleToolbarPngExport
  }
}
