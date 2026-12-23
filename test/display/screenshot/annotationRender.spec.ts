// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { drawShape, drawWatermark, renderScene } from '@/components/ui/display/screenshot/annotationRender'
import { canvasToBlob, composeExportCanvas, dataUrlToBlob, normalizePngFilename } from '@/components/ui/display/screenshot/annotationExport'
import { COUNTER_TEXT_COLOR, type ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'
import { installCanvasMock, type CanvasMockHandle, type FakeCtx } from './fakeCanvas'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

let mock: CanvasMockHandle | null = null
afterEach(() => {
  mock?.restore()
  mock = null
})

function setup(): FakeCtx {
  mock = installCanvasMock()
  const canvas = document.createElement('canvas')
  canvas.width = 400
  canvas.height = 300
  return mock.getMainCtx(canvas)
}

describe('drawShape 渲染纯函数', () => {
  it('rect 与 ellipse 描边参数正确', () => {
    const ctx = setup()
    drawShape(ctx as unknown as CanvasRenderingContext2D, { id: 'r', type: 'rect', x: 10, y: 20, w: 100, h: 50, color: 'rgb(255, 0, 0)', lineWidth: 3 })
    expect(ctx.calls.strokeRect[0]).toEqual([10, 20, 100, 50])

    drawShape(ctx as unknown as CanvasRenderingContext2D, { id: 'e', type: 'ellipse', x: 0, y: 0, w: 80, h: 40, color: 'blue', lineWidth: 2 })
    expect(ctx.calls.ellipse).toHaveLength(1)
    expect(ctx.calls.ellipse[0].slice(0, 4)).toEqual([40, 20, 40, 20])
    expect(ctx.calls.stroke.length).toBe(1)
  })

  it('arrow 方向控制端头数量与形状：none=0 / single=1 / both=2', () => {
    const base = { id: 'a', type: 'arrow' as const, points: [{ x: 0, y: 0 }, { x: 100, y: 50 }], head: 'triangle' as const, lineStyle: 'straight' as const, color: 'red', lineWidth: 2 }
    const none = setup()
    drawShape(none as unknown as CanvasRenderingContext2D, { ...base, direction: 'none' })
    expect(none.calls.fill).toHaveLength(0)

    const single = setup()
    drawShape(single as unknown as CanvasRenderingContext2D, { ...base, direction: 'single' })
    expect(single.calls.fill).toHaveLength(1)

    const both = setup()
    drawShape(both as unknown as CanvasRenderingContext2D, { ...base, direction: 'both' })
    expect(both.calls.fill).toHaveLength(2)

    // circle 头用 arc + fill；square 头用 fillRect
    const circle = setup()
    drawShape(circle as unknown as CanvasRenderingContext2D, { ...base, head: 'circle', direction: 'both' })
    expect(circle.calls.arc).toHaveLength(2)
    const square = setup()
    drawShape(square as unknown as CanvasRenderingContext2D, { ...base, head: 'square', direction: 'single' })
    expect(square.calls.fillRect).toHaveLength(1)
  })

  it('arrow curve 使用 quadraticCurveTo，polyline 拐角用 arcTo 圆角过渡', () => {
    const curve = setup()
    drawShape(curve as unknown as CanvasRenderingContext2D, {
      id: 'c', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 100, y: 100 }],
      direction: 'single', head: 'triangle', lineStyle: 'curve', color: 'red', lineWidth: 2
    })
    expect(curve.calls.quadraticCurveTo).toHaveLength(1)

    const poly = setup()
    drawShape(poly as unknown as CanvasRenderingContext2D, {
      id: 'p', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 80 }, { x: 200, y: 80 }],
      direction: 'none', head: 'triangle', lineStyle: 'polyline', color: 'red', lineWidth: 2
    })
    expect(poly.calls.moveTo).toHaveLength(1)
    expect(poly.calls.arcTo).toEqual([
      [100, 0, 100, 80, 12],
      [100, 80, 200, 80, 12]
    ])
    expect(poly.calls.lineTo).toEqual([[200, 80]])

    // 短线段/共线退化：圆角半径按半段长钳制，共线直接 lineTo
    const shortPoly = setup()
    drawShape(shortPoly as unknown as CanvasRenderingContext2D, {
      id: 'sp', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 8 }, { x: 30, y: 8 }],
      direction: 'none', head: 'triangle', lineStyle: 'polyline', color: 'red', lineWidth: 2
    })
    expect(shortPoly.calls.arcTo[0]).toEqual([10, 0, 10, 8, 4])

    const flat = setup()
    drawShape(flat as unknown as CanvasRenderingContext2D, {
      id: 'fp', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 0 }, { x: 100, y: 0 }],
      direction: 'none', head: 'triangle', lineStyle: 'polyline', color: 'red', lineWidth: 2
    })
    expect(flat.calls.arcTo).toHaveLength(0)
    expect(flat.calls.lineTo).toHaveLength(3)
  })

  it('双向箭头起点端头独立渲染，缺省 startHead 回退沿用终点 head', () => {
    const mixed = setup()
    drawShape(mixed as unknown as CanvasRenderingContext2D, {
      id: 'ab', type: 'arrow', points: [{ x: 0, y: 10 }, { x: 100, y: 10 }],
      direction: 'both', head: 'triangle', startHead: 'circle', lineStyle: 'straight', color: 'red', lineWidth: 2
    })
    expect(mixed.calls.arc).toHaveLength(1) // 起点圆形端头
    expect(mixed.calls.fill).toHaveLength(2) // 圆形 + 三角各填充一次

    const fallback = setup()
    drawShape(fallback as unknown as CanvasRenderingContext2D, {
      id: 'ab2', type: 'arrow', points: [{ x: 0, y: 10 }, { x: 100, y: 10 }],
      direction: 'both', head: 'circle', lineStyle: 'straight', color: 'red', lineWidth: 2
    })
    expect(fallback.calls.arc).toHaveLength(2)
  })

  it('renderScene 仅在传入 selectedShape 时绘制选中框与控制点（导出不包含）', () => {
    const rect: ScreenshotShape = { id: 'r', type: 'rect', x: 10, y: 20, w: 100, h: 60, color: 'red', lineWidth: 2 }

    const plain = setup()
    renderScene(plain as unknown as CanvasRenderingContext2D, { width: 400, height: 300, shapes: [rect] })
    expect(plain.calls.setLineDash ?? []).toHaveLength(0)
    expect(plain.calls.strokeRect).toHaveLength(1)
    expect(plain.calls.fillRect).toHaveLength(0)

    const selected = setup()
    renderScene(selected as unknown as CanvasRenderingContext2D, { width: 400, height: 300, shapes: [rect], selectedShape: rect })
    expect(selected.calls.setLineDash).toEqual([[[5, 3]], [[]]])
    expect(selected.calls.strokeRect).toHaveLength(1 + 1 + 8) // 对象本身 + 选中框 + 8 控制点
    expect(selected.calls.fillRect).toHaveLength(8)
  })

  it('brush 圆角线帽连续折线绘制', () => {
    const ctx = setup()
    drawShape(ctx as unknown as CanvasRenderingContext2D, {
      id: 'b', type: 'brush', points: [{ x: 1, y: 1 }, { x: 10, y: 12 }, { x: 20, y: 5 }], color: 'red', lineWidth: 4
    })
    expect(ctx.lineCap).toBe('round')
    expect(ctx.calls.moveTo).toHaveLength(1)
    expect(ctx.calls.lineTo).toHaveLength(2)
    expect(ctx.calls.stroke).toHaveLength(1)
    expect(ctx.compositeAtStroke).toEqual(['source-over'])
  })

  it('highlighter 使用半透明 multiply 正片叠底与圆头宽笔触', () => {
    const ctx = setup()
    drawShape(ctx as unknown as CanvasRenderingContext2D, {
      id: 'h', type: 'highlighter', points: [{ x: 10, y: 20 }, { x: 120, y: 20 }],
      color: 'rgb(var(--c-yellow-300, 253 224 71))', lineWidth: 18
    })
    expect(ctx.compositeAtStroke).toEqual(['multiply'])
    expect(ctx.alphaAtStroke[0]).toBeCloseTo(0.45)
    expect(ctx.lineCap).toBe('round')
    expect(ctx.calls.lineTo).toEqual([[120, 20]])
    // 单击单点也画出一个圆头短划
    const dot = setup()
    drawShape(dot as unknown as CanvasRenderingContext2D, {
      id: 'h2', type: 'highlighter', points: [{ x: 30, y: 40 }], color: 'red', lineWidth: 12
    })
    expect(dot.calls.lineTo).toHaveLength(1)
    expect(dot.compositeAtStroke).toEqual(['multiply'])
  })

  it('mosaic 用离屏缩小 + 关闭平滑放大画回，blackout 纯黑填充', () => {
    const ctx = setup()
    drawShape(ctx as unknown as CanvasRenderingContext2D, { id: 'm', type: 'mosaic', x: 20, y: 30, w: 120, h: 60, blockSize: 10 })
    const lastIdx = ctx.calls.drawImage.length - 1
    expect(lastIdx).toBeGreaterThanOrEqual(0)
    const args = ctx.calls.drawImage[lastIdx] as unknown[]
    expect(args).toHaveLength(9)
    expect(args.slice(5)).toEqual([20, 30, 120, 60])
    const srcSmall = args[0] as HTMLCanvasElement
    expect(srcSmall.width).toBe(12) // 120 / 10
    expect(ctx.smoothingAtDrawImage[lastIdx]).toBe(false)

    const black = setup()
    drawShape(black as unknown as CanvasRenderingContext2D, { id: 'k', type: 'blackout', x: 5, y: 6, w: 70, h: 20 })
    expect(black.calls.fillRect[0]).toEqual([5, 6, 70, 20])
    expect(black.fillStyleAtFillRect[0]).toBe('rgb(0 0 0)')
  })

  it('text 字号/加粗/对齐/多行与背景框 fillRect 控制', () => {
    const noBg = setup()
    drawShape(noBg as unknown as CanvasRenderingContext2D, {
      id: 't', type: 'text', x: 100, y: 20, text: 'hello\nworld!', fontSize: 24,
      color: 'rgb(1, 2, 3)', bold: true, align: 'center', bgColor: ''
    })
    expect(noBg.calls.fillRect).toHaveLength(0)
    expect(noBg.calls.fillText).toHaveLength(2)
    expect(noBg.fontAtFillText[0]).toContain('bold')
    expect(noBg.fontAtFillText[0]).toContain('24px')
    expect(noBg.alignAtFillText[0]).toBe('center')

    const withBg = setup()
    drawShape(withBg as unknown as CanvasRenderingContext2D, {
      id: 't2', type: 'text', x: 100, y: 20, text: 'hi', fontSize: 16,
      color: 'black', bold: false, align: 'right', bgColor: 'rgb(var(--c-yellow-200, 254 240 138))'
    })
    expect(withBg.calls.fillRect).toHaveLength(1)
    // right 对齐背景框右缘约对齐 x=100（含 padding 4）
    const bgArgs = withBg.calls.fillRect[0] as number[]
    expect(bgArgs[0] + bgArgs[2]).toBeCloseTo(104)
  })

  it('counter 画圆底与居中数字文本', () => {
    const ctx = setup()
    drawShape(ctx as unknown as CanvasRenderingContext2D, {
      id: 'c', type: 'counter', x: 50, y: 60, value: 9, radius: 14, color: COUNTER_TEXT_COLOR, bgColor: 'rgb(59 130 246)'
    })
    expect(ctx.calls.arc[0].slice(0, 3)).toEqual([50, 60, 14])
    expect(ctx.calls.fill).toHaveLength(1)
    expect(ctx.calls.fillText[0][0]).toBe('9')
    expect(ctx.alignAtFillText[0]).toBe('center')
  })

  it('magnifier 9 参数裁剪放大、平滑开启并描边，采样自 baseCanvas', () => {
    const ctx = setup()
    const base = document.createElement('canvas')
    base.width = 400
    base.height = 300
    drawShape(ctx as unknown as CanvasRenderingContext2D, {
      id: 'mg', type: 'magnifier', x: 10, y: 20, w: 40, h: 30, zoom: 3, color: 'red', lineWidth: 2
    }, base)
    expect(ctx.calls.drawImage).toHaveLength(1)
    expect(ctx.calls.drawImage[0]).toEqual([base, 10, 20, 40, 30, 10, 20, 120, 90])
    expect(ctx.smoothingAtDrawImage[0]).toBe(true)
    expect(ctx.calls.strokeRect[0]).toEqual([10, 20, 120, 90])
  })
})

describe('watermark 与场景/导出', () => {
  it('watermark 关闭或空文字不绘制，开启时旋转并平铺多次 fillText', () => {
    const off = setup()
    drawWatermark(off as unknown as CanvasRenderingContext2D, 400, 300, { enabled: false, text: 'hello' })
    expect(off.calls.fillText).toHaveLength(0)
    expect(off.calls.rotate).toHaveLength(0)

    const empty = setup()
    drawWatermark(empty as unknown as CanvasRenderingContext2D, 400, 300, { enabled: true, text: '' })
    expect(empty.calls.fillText).toHaveLength(0)

    const on = setup()
    drawWatermark(on as unknown as CanvasRenderingContext2D, 400, 300, { enabled: true, text: '机密', opacity: 0.2, angle: -30 })
    expect(on.calls.rotate).toHaveLength(1)
    expect(on.calls.fillText.length).toBeGreaterThan(2)
    expect(on.calls.save).toHaveLength(1)
    expect(on.calls.restore).toHaveLength(1)
  })

  it('renderScene 顺序绘制底图与 shapes 再叠水印', () => {
    const ctx = setup()
    const base = document.createElement('canvas')
    base.width = 400
    base.height = 300
    const shapes: ScreenshotShape[] = [
      { id: 'b1', type: 'blackout', x: 0, y: 0, w: 10, h: 10 },
      { id: 'b2', type: 'blackout', x: 20, y: 20, w: 10, h: 10 }
    ]
    renderScene(ctx as unknown as CanvasRenderingContext2D, {
      width: 400, height: 300, baseCanvas: base, shapes,
      watermark: { enabled: true, text: 'W' }
    })
    expect(ctx.calls.drawImage[0][0]).toBe(base)
    expect(ctx.calls.fillRect).toHaveLength(2)
    expect(ctx.calls.fillText.length).toBeGreaterThan(0)
  })

  it('composeExportCanvas 按 pixelRatio 放大且最大边长不超过 16384', () => {
    mock = installCanvasMock()
    const base = document.createElement('canvas')
    base.width = 500
    base.height = 400
    const out = composeExportCanvas(base, [{ id: 'r', type: 'blackout', x: 0, y: 0, w: 10, h: 10 }], undefined, 2)
    expect(out.width).toBe(1000)
    expect(out.height).toBe(800)

    const huge = document.createElement('canvas')
    huge.width = 20000
    huge.height = 100
    const capped = composeExportCanvas(huge, [], undefined, 4)
    expect(capped.width).toBeLessThanOrEqual(16384)
  })

  it('canvasToBlob / dataUrlToBlob / normalizePngFilename 健壮回退', async () => {
    mock = installCanvasMock()
    const c = document.createElement('canvas')
    const blob = await canvasToBlob(c)
    expect(blob).toBeInstanceOf(Blob)
    expect(normalizePngFilename('shot')).toBe('shot.png')
    expect(normalizePngFilename('a.PNG')).toBe('a.PNG')
    expect(normalizePngFilename()).toBe('screenshot.png')
    const b2 = dataUrlToBlob('data:image/png;base64,AAAA')
    expect(b2?.type).toBe('image/png')
  })
})
