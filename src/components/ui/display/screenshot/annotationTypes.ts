export type ScreenshotTool =
  | 'select' | 'rect' | 'ellipse' | 'arrow' | 'brush' | 'highlighter' | 'mosaic' | 'blackout'
  | 'text' | 'counter' | 'eraser' | 'magnifier'

export type ScreenshotArrowDirection = 'none' | 'single' | 'both'
export type ScreenshotArrowHead = 'triangle' | 'circle' | 'square'
export type ScreenshotLineStyle = 'straight' | 'curve' | 'polyline'
export type ScreenshotTextAlign = 'left' | 'center' | 'right'

export interface ScreenshotPoint {
  x: number
  y: number
}

interface ShapeBase {
  id: string
}

export type ScreenshotShape =
  | (ShapeBase & { type: 'rect'; x: number; y: number; w: number; h: number; color: string; lineWidth: number })
  | (ShapeBase & { type: 'ellipse'; x: number; y: number; w: number; h: number; color: string; lineWidth: number })
  | (ShapeBase & {
      type: 'arrow'
      points: ScreenshotPoint[]
      direction: ScreenshotArrowDirection
      head: ScreenshotArrowHead
      startHead?: ScreenshotArrowHead
      lineStyle: ScreenshotLineStyle
      color: string
      lineWidth: number
    })
  | (ShapeBase & { type: 'brush'; points: ScreenshotPoint[]; color: string; lineWidth: number })
  | (ShapeBase & { type: 'highlighter'; points: ScreenshotPoint[]; color: string; lineWidth: number })
  | (ShapeBase & { type: 'mosaic'; x: number; y: number; w: number; h: number; blockSize: number })
  | (ShapeBase & { type: 'blackout'; x: number; y: number; w: number; h: number })
  | (ShapeBase & {
      type: 'text'
      x: number
      y: number
      text: string
      fontSize: number
      color: string
      bold: boolean
      align: ScreenshotTextAlign
      bgColor: string
    })
  | (ShapeBase & { type: 'counter'; x: number; y: number; value: number; radius: number; color: string; bgColor: string })
  | (ShapeBase & { type: 'magnifier'; x: number; y: number; w: number; h: number; zoom: number; color: string; lineWidth: number })

export interface ScreenshotWatermark {
  enabled?: boolean
  text?: string
  color?: string
  fontSize?: number
  opacity?: number
  angle?: number
  gapX?: number
  gapY?: number
}

export interface ScreenshotStyleOptions {
  color: string
  lineWidth: number
  brushWidth: number
  highlighterColor: string
  highlighterWidth: number
  counterColor: string
  counterBgColor: string
  fontSize: number
  bold: boolean
  align: ScreenshotTextAlign
  bgColor: string
  arrowDirection: ScreenshotArrowDirection
  arrowHead: ScreenshotArrowHead
  arrowStartHead?: ScreenshotArrowHead
  lineStyle: ScreenshotLineStyle
  blockSize: number
  zoom: number
}

export interface ScreenshotServices {
  saveBlob?: (blob: Blob, filename: string) => Promise<void> | void
  copyBlob?: (blob: Blob) => Promise<boolean> | boolean
}

export interface ScreenshotSavePayload {
  blob: Blob | null
  dataUrl: string
  filename: string
}

export interface ScreenshotAnnotatorProps {
  image?: string | Blob | HTMLCanvasElement | null
  watermark?: ScreenshotWatermark
  pixelRatio?: number
  filename?: string
  maxHistory?: number
  services?: ScreenshotServices | null
  toolbar?: boolean
  fill?: boolean
}

export const COLOR_SWATCHES: ReadonlyArray<{ key: string; color: string }> = [
  { key: 'red', color: 'rgb(var(--c-red-500, 239 68 68))' },
  { key: 'orange', color: 'rgb(var(--c-orange-500, 249 115 22))' },
  { key: 'yellow', color: 'rgb(var(--c-yellow-500, 234 179 8))' },
  { key: 'green', color: 'rgb(var(--c-green-500, 34 197 94))' },
  { key: 'blue', color: 'rgb(var(--c-blue-500, 59 130 246))' },
  { key: 'purple', color: 'rgb(var(--c-purple-500, 168 85 247))' },
  { key: 'black', color: 'rgb(var(--c-gray-900, 17 24 39))' },
  { key: 'white', color: 'rgb(var(--c-white, 255 255 255))' }
]

export const HIGHLIGHTER_SWATCHES: ReadonlyArray<{ key: string; color: string }> = [
  { key: 'yellow', color: 'rgb(var(--c-yellow-300, 253 224 71))' },
  { key: 'green', color: 'rgb(var(--c-green-400, 74 222 128))' },
  { key: 'pink', color: 'rgb(var(--c-pink-400, 244 114 182))' },
  { key: 'blue', color: 'rgb(var(--c-blue-400, 96 165 250))' },
  { key: 'orange', color: 'rgb(var(--c-orange-400, 251 146 60))' },
  { key: 'purple', color: 'rgb(var(--c-purple-400, 192 132 252))' }
]

export const HIGHLIGHTER_OPACITY = 0.45

export const COUNTER_BG_COLOR = 'rgb(var(--c-blue-500, 59 130 246))'
export const COUNTER_TEXT_COLOR = 'rgb(var(--c-white, 255 255 255))'

export const COUNTER_COLOR_PAIRS: ReadonlyArray<{ key: string; bgColor: string; color: string }> = [
  { key: 'blue', bgColor: COUNTER_BG_COLOR, color: COUNTER_TEXT_COLOR },
  { key: 'red', bgColor: 'rgb(var(--c-red-500, 239 68 68))', color: COUNTER_TEXT_COLOR },
  { key: 'green', bgColor: 'rgb(var(--c-green-600, 22 163 74))', color: COUNTER_TEXT_COLOR },
  { key: 'yellow', bgColor: 'rgb(var(--c-yellow-300, 253 224 71))', color: 'rgb(var(--c-gray-900, 17 24 39))' },
  { key: 'purple', bgColor: 'rgb(var(--c-purple-500, 168 85 247))', color: COUNTER_TEXT_COLOR },
  { key: 'orange', bgColor: 'rgb(var(--c-orange-500, 249 115 22))', color: COUNTER_TEXT_COLOR },
  { key: 'black', bgColor: 'rgb(var(--c-gray-900, 17 24 39))', color: COUNTER_TEXT_COLOR },
  { key: 'white', bgColor: 'rgb(var(--c-white, 255 255 255))', color: 'rgb(var(--c-gray-900, 17 24 39))' }
]

export const DEFAULT_WATERMARK: Required<ScreenshotWatermark> = {
  enabled: false,
  text: '',
  color: 'rgb(var(--c-gray-600, 75 85 99))',
  fontSize: 22,
  opacity: 0.16,
  angle: -30,
  gapX: 200,
  gapY: 130
}

export const DEFAULT_STYLE_OPTIONS: ScreenshotStyleOptions = {
  color: COLOR_SWATCHES[0].color,
  lineWidth: 2,
  brushWidth: 3,
  highlighterColor: HIGHLIGHTER_SWATCHES[0].color,
  highlighterWidth: 18,
  counterColor: COUNTER_TEXT_COLOR,
  counterBgColor: COUNTER_BG_COLOR,
  fontSize: 18,
  bold: false,
  align: 'left',
  bgColor: '',
  arrowDirection: 'single',
  arrowHead: 'triangle',
  lineStyle: 'straight',
  blockSize: 12,
  zoom: 2
}
