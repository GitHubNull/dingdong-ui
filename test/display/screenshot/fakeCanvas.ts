export interface FakeCtx {
  canvas: HTMLCanvasElement
  calls: Record<string, unknown[][]>
  smoothingAtDrawImage: boolean[]
  fontAtFillText: string[]
  alignAtFillText: string[]
  fillStyleAtFillRect: string[]
  fillStyleAtFill: string[]
  compositeAtStroke: string[]
  alphaAtStroke: number[]
  [key: string]: unknown
}

const CTX_METHODS = [
  'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'save', 'restore', 'translate', 'scale',
  'rotate', 'beginPath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'arcTo', 'arc', 'ellipse', 'closePath',
  'stroke', 'fill', 'fillText', 'setLineDash', 'rect', 'bezierCurveTo'
]

export function createFakeCtx(canvas: HTMLCanvasElement): FakeCtx {
  const ctx: FakeCtx = {
    canvas,
    calls: {},
    smoothingAtDrawImage: [],
    fontAtFillText: [],
    alignAtFillText: [],
    fillStyleAtFillRect: [],
    fillStyleAtFill: [],
    compositeAtStroke: [],
    alphaAtStroke: [],
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '10px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineCap: 'butt',
    lineJoin: 'miter',
    imageSmoothingEnabled: true
  }
  const stack: Record<string, unknown>[] = []
  for (const name of CTX_METHODS) {
    ctx.calls[name] = []
    ctx[name] = (...args: unknown[]) => {
      ctx.calls[name].push(args)
      if (name === 'save') {
        stack.push({
          fillStyle: ctx.fillStyle, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth,
          font: ctx.font, textAlign: ctx.textAlign, textBaseline: ctx.textBaseline,
          globalAlpha: ctx.globalAlpha, imageSmoothingEnabled: ctx.imageSmoothingEnabled,
          globalCompositeOperation: ctx.globalCompositeOperation
        })
      } else if (name === 'restore' && stack.length) {
        Object.assign(ctx, stack.pop())
      }
      if (name === 'drawImage') ctx.smoothingAtDrawImage.push(Boolean(ctx.imageSmoothingEnabled))
      if (name === 'fillText') {
        ctx.fontAtFillText.push(String(ctx.font))
        ctx.alignAtFillText.push(String(ctx.textAlign))
      }
      if (name === 'fillRect') ctx.fillStyleAtFillRect.push(String(ctx.fillStyle))
      if (name === 'fill') ctx.fillStyleAtFill.push(String(ctx.fillStyle))
      if (name === 'stroke') {
        ctx.compositeAtStroke.push(String(ctx.globalCompositeOperation))
        ctx.alphaAtStroke.push(Number(ctx.globalAlpha))
      }
    }
  }
  ctx.measureText = (t: string) => ({ width: String(t).length * 7 })
  ctx.getImageData = () => ({ data: new Uint8ClampedArray(4) })
  ctx.putImageData = () => undefined
  ctx.createImageData = () => ({ data: new Uint8ClampedArray(4) })
  return ctx
}

export interface CanvasMockHandle {
  contexts: WeakMap<HTMLCanvasElement, FakeCtx>
  getMainCtx: (canvas: HTMLCanvasElement) => FakeCtx
  restore: () => void
}

export function installCanvasMock(): CanvasMockHandle {
  const proto = HTMLCanvasElement.prototype
  const descKeys = ['getContext', 'toDataURL', 'toBlob'] as const
  const originals: Record<string, PropertyDescriptor | undefined> = {}
  for (const k of descKeys) originals[k] = Object.getOwnPropertyDescriptor(proto, k)

  const contexts = new WeakMap<HTMLCanvasElement, FakeCtx>()
  Object.defineProperty(proto, 'getContext', {
    configurable: true,
    writable: true,
    value: function (this: HTMLCanvasElement) {
      let ctx = contexts.get(this)
      if (!ctx) {
        ctx = createFakeCtx(this)
        contexts.set(this, ctx)
      }
      return ctx
    }
  })
  Object.defineProperty(proto, 'toDataURL', {
    configurable: true,
    writable: true,
    value: () => 'data:image/png;base64,AAAA'
  })
  Object.defineProperty(proto, 'toBlob', {
    configurable: true,
    writable: true,
    value: (cb: BlobCallback) => cb(new Blob(['x'], { type: 'image/png' }))
  })

  return {
    contexts,
    getMainCtx: (canvas) => canvas.getContext('2d') as unknown as FakeCtx,
    restore: () => {
      for (const k of descKeys) {
        if (originals[k]) Object.defineProperty(proto, k, originals[k]!)
        else delete (proto as unknown as Record<string, unknown>)[k]
      }
    }
  }
}
