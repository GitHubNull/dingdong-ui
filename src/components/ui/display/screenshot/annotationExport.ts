import { renderScene } from './annotationRender'
import type { ScreenshotShape, ScreenshotWatermark } from './annotationTypes'

const MAX_EXPORT_SIDE = 16384

export function safeContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  try {
    return canvas.getContext('2d')
  } catch {
    return null
  }
}

export interface LoadedImageCanvas {
  canvas: HTMLCanvasElement
  width: number
  height: number
}

function imageElementToCanvas(img: HTMLImageElement): LoadedImageCanvas {
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  if (!width || !height) throw new Error('Image has zero size')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = safeContext(canvas)
  if (ctx) ctx.drawImage(img, 0, 0, width, height)
  return { canvas, width, height }
}

function loadViaImage(src: string): Promise<LoadedImageCanvas> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (!/^(data:|blob:)/i.test(src)) img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        resolve(imageElementToCanvas(img))
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)))
      }
    }
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = src
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(blob)
  })
}

export function copyCanvas(source: HTMLCanvasElement): LoadedImageCanvas {
  const width = source.width
  const height = source.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = safeContext(canvas)
  if (ctx) {
    try {
      ctx.drawImage(source, 0, 0, width, height)
    } catch {
      // happy-dom without 2d backend
    }
  }
  return { canvas, width, height }
}

export async function loadSourceToCanvas(source: string | Blob | HTMLCanvasElement): Promise<LoadedImageCanvas> {
  if (typeof HTMLCanvasElement !== 'undefined' && source instanceof HTMLCanvasElement) {
    return copyCanvas(source)
  }
  if (typeof source === 'string') return loadViaImage(source)
  const dataUrl = await blobToDataUrl(source as Blob)
  return loadViaImage(dataUrl)
}

export function composeExportCanvas(
  baseCanvas: HTMLCanvasElement,
  shapes: ScreenshotShape[],
  watermark?: ScreenshotWatermark,
  pixelRatio = 1
): HTMLCanvasElement {
  const width = baseCanvas.width
  const height = baseCanvas.height
  let ratio = pixelRatio > 0 ? pixelRatio : 1
  const maxSide = Math.max(width, height, 1)
  if (maxSide * ratio > MAX_EXPORT_SIDE) ratio = MAX_EXPORT_SIDE / maxSide
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * ratio))
  canvas.height = Math.max(1, Math.round(height * ratio))
  const ctx = safeContext(canvas)
  if (ctx) {
    ctx.save()
    ctx.scale(ratio, ratio)
    renderScene(ctx, { width, height, baseCanvas, shapes, watermark })
    ctx.restore()
  }
  return canvas
}

export function safeToDataUrl(canvas: HTMLCanvasElement): string {
  try {
    return canvas.toDataURL('image/png')
  } catch {
    return ''
  }
}

export function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [head, body = ''] = dataUrl.split(',')
    const mime = head.match(/data:([^;]+)/)?.[1] || 'image/png'
    const binary = atob(body)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new Blob([bytes], { type: mime })
  } catch {
    return null
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob)
          else resolve(dataUrlToBlob(safeToDataUrl(canvas)))
        }, 'image/png')
        return
      }
    } catch {
      // fall back to toDataURL below
    }
    resolve(dataUrlToBlob(safeToDataUrl(canvas)))
  })
}

export function normalizePngFilename(name?: string): string {
  const trimmed = (name || '').trim() || 'screenshot.png'
  return /\.png$/i.test(trimmed) ? trimmed : `${trimmed}.png`
}
