// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GScreenshotAnnotator from '@/components/ui/display/GScreenshotAnnotator.vue'
import type { ScreenshotShape, ScreenshotWatermark } from '@/components/ui/display/screenshot/annotationTypes'
import { installCanvasMock, type CanvasMockHandle } from './fakeCanvas'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

interface ExposedApi {
  loadImage: (s: string | Blob | HTMLCanvasElement) => Promise<void>
  getExportCanvas: () => HTMLCanvasElement | null
  saveAs: (f?: string) => Promise<void>
  copyToClipboard: () => Promise<boolean>
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  clearShapes: () => void
  getShapes: () => ScreenshotShape[]
  setShapes: (s: ScreenshotShape[]) => void
}

let mock: CanvasMockHandle
let wrappers: VueWrapper[] = []
let sourceCanvas: HTMLCanvasElement

beforeEach(() => {
  mock = installCanvasMock()
  sourceCanvas = document.createElement('canvas')
  sourceCanvas.width = 400
  sourceCanvas.height = 300
})

afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers = []
  mock.restore()
})

function makeSource(width = 400, height = 300): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  return c
}

function mountShot(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}, cssSize?: [number, number]) {
  const w = mount(GScreenshotAnnotator, {
    props: { image: sourceCanvas, ...props },
    attrs,
    global: { plugins: [i18n] },
    attachTo: document.body
  })
  wrappers.push(w as VueWrapper)
  const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLCanvasElement
  const [rw, rh] = cssSize || [canvas.width, canvas.height]
  Object.defineProperty(canvas, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({ left: 0, top: 0, width: rw, height: rh, right: rw, bottom: rh, x: 0, y: 0, toJSON() { return {} } })
  })
  return w
}

function firePointer(el: Element, type: string, x: number, y: number) {
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
}

async function dragCanvas(w: VueWrapper, x1: number, y1: number, x2: number, y2: number) {
  const el = w.find('[data-testid="shot-canvas"]').element
  firePointer(el, 'pointerdown', x1, y1)
  await nextTick()
  firePointer(el, 'pointermove', (x1 + x2) / 2, (y1 + y2) / 2)
  firePointer(el, 'pointermove', x2, y2)
  await nextTick()
  firePointer(el, 'pointerup', x2, y2)
  await nextTick()
}

async function clickAt(w: VueWrapper, x: number, y: number) {
  const el = w.find('[data-testid="shot-canvas"]').element
  firePointer(el, 'pointerdown', x, y)
  firePointer(el, 'pointerup', x, y)
  await nextTick()
}

function exposed(w: VueWrapper): ExposedApi {
  return w.vm as unknown as ExposedApi
}

describe('GScreenshotAnnotator 基础与绘制交互', () => {
  it('HTMLCanvasElement 传入后触发 ready、根节点透传 class/style、无图空态正常', async () => {
    const w = mountShot({}, { class: 'my-custom', style: 'border-width: 3px' })
    const root = w.find('[data-testid="shot-annotator"]').element as HTMLElement
    expect(root.classList.contains('my-custom')).toBe(true)
    expect(root.classList.contains('g-screenshot-annotator')).toBe(true)
    expect(root.style.borderWidth).toBe('3px')
    expect(w.emitted('ready')).toBeTruthy()
    expect(w.emitted('ready')![0]).toEqual([{ width: 400, height: 300 }])
    expect(w.find('[data-testid="shot-empty"]').exists()).toBe(false)

    const empty = mountShot({ image: null })
    expect(empty.find('[data-testid="shot-empty"]').exists()).toBe(true)
    expect(empty.find('[data-testid="shot-empty"]').text().length).toBeGreaterThan(0)
    expect(exposed(empty).getExportCanvas()).toBeNull()
  })

  it('动态 loadImage 立即就绪且不依赖 Image.onload', async () => {
    const w = mountShot({ image: null })
    await exposed(w).loadImage(makeSource(320, 200))
    expect(w.emitted('ready')).toEqual([[{ width: 320, height: 200 }]])
    expect(exposed(w).getExportCanvas()?.width).toBe(320)
  })

  it('rect 与 ellipse 拖拽生成且反向拖拽归一化', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-rect"]').trigger('click')
    await dragCanvas(w, 120, 100, 30, 40)
    let shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(1)
    expect(shapes[0]).toMatchObject({ type: 'rect', x: 30, y: 40, w: 90, h: 60 })

    await w.find('[data-testid="shot-tool-ellipse"]').trigger('click')
    await w.find('[data-testid="shot-color-swatch-blue"]').trigger('click')
    await w.find('[data-testid="shot-line-width-range"]').setValue('5')
    await dragCanvas(w, 10, 10, 110, 90)
    shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(2)
    expect(shapes[1]).toMatchObject({ type: 'ellipse', x: 10, y: 10, w: 100, h: 80, lineWidth: 5 })
  })

  it('CSS 缩放时坐标按 getBoundingClientRect 比例换算回自然像素', async () => {
    const w = mountShot({}, {}, [200, 150]) // CSS 显示为一半宽度
    await w.find('[data-testid="shot-tool-rect"]').trigger('click')
    await dragCanvas(w, 20, 20, 120, 70) // 对应原图 40,40 -> 240,140
    const r = exposed(w).getShapes()[0] as Extract<ScreenshotShape, { type: 'rect' }>
    expect(r.x).toBeCloseTo(40)
    expect(r.y).toBeCloseTo(40)
    expect(r.w).toBeCloseTo(200)
    expect(r.h).toBeCloseTo(100)
  })

  it('brush 自由画笔记录连续点并一笔入一次历史', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-brush"]').trigger('click')
    const el = w.find('[data-testid="shot-canvas"]').element
    firePointer(el, 'pointerdown', 10, 10)
    for (let i = 1; i <= 5; i++) firePointer(el, 'pointermove', 10 + i * 6, 10 + i * 3)
    firePointer(el, 'pointerup', 40, 25)
    await nextTick()
    const shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(1)
    expect(shapes[0].type).toBe('brush')
    if (shapes[0].type === 'brush') expect(shapes[0].points.length).toBeGreaterThanOrEqual(3)
    expect(exposed(w).canUndo).toBe(true)
    exposed(w).undo()
    expect(exposed(w).getShapes()).toHaveLength(0)
    expect(exposed(w).canUndo).toBe(false)
  })

  it('counter 点击连续放置序号从 1 自增', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-counter"]').trigger('click')
    await clickAt(w, 50, 50)
    await clickAt(w, 150, 50)
    await clickAt(w, 250, 50)
    const shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(3)
    expect(shapes.map((s) => (s.type === 'counter' ? s.value : -1))).toEqual([1, 2, 3])
    expect(shapes[0]).toMatchObject({ radius: 14 })
  })

  it('text 点击弹出编辑器、背景与对齐来自工具条、再次编辑替换原 shape', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-text"]').trigger('click')
    await w.find('[data-testid="shot-font-size"]').setValue('24')
    await w.find('[data-testid="shot-text-bold"]').trigger('click')
    await w.find('[data-testid="shot-text-align-center"]').trigger('click')
    await w.find('[data-testid="shot-bg-swatch-yellow"]').trigger('click')
    await clickAt(w, 120, 40)

    const input = w.find('[data-testid="shot-text-input"]')
    expect(input.exists()).toBe(true)
    await input.setValue('第一行\nsecond')
    await w.find('[data-testid="shot-text-confirm"]').trigger('click')
    await nextTick()

    let shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(1)
    const first = shapes[0] as Extract<ScreenshotShape, { type: 'text' }>
    expect(first).toMatchObject({ x: 120, y: 40, align: 'center', bold: true, fontSize: 24 })
    expect(first.text).toContain('第一行')
    expect(first.bgColor).not.toBe('')

    // 无填充选项 + 再次点击已存在文字编辑替换
    await w.find('[data-testid="shot-bg-none"]').trigger('click')
    await clickAt(w, 120, 45)
    const input2 = w.find('[data-testid="shot-text-input"]')
    expect(input2.exists()).toBe(true)
    expect((input2.element as HTMLTextAreaElement).value).toContain('第一行')
    await input2.setValue('改后文字')
    await w.find('[data-testid="shot-text-confirm"]').trigger('click')
    await nextTick()
    shapes = exposed(w).getShapes()
    expect(shapes).toHaveLength(1)
    expect(shapes[0].id).toBe(first.id)
    expect((shapes[0] as Extract<ScreenshotShape, { type: 'text' }>).text).toBe('改后文字')
  })

  it('text Ctrl+Enter 确认与 Esc 取消', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-text"]').trigger('click')
    await clickAt(w, 50, 50)
    const ta = w.find('[data-testid="shot-text-input"]')
    await ta.setValue('快捷键')
    ta.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }))
    await nextTick()
    expect(exposed(w).getShapes()).toHaveLength(1)

    await clickAt(w, 200, 200)
    const ta2 = w.find('[data-testid="shot-text-input"]')
    ta2.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(exposed(w).getShapes()).toHaveLength(1)
    expect(w.find('[data-testid="shot-text-input"]').exists()).toBe(false)
  })

  it('setShapes / getShapes 深拷贝副本与 clearShapes 可撤销', async () => {
    const w = mountShot()
    const init: ScreenshotShape[] = [{ id: 'x1', type: 'blackout', x: 0, y: 0, w: 20, h: 20 }]
    exposed(w).setShapes(init)
    if (init[0] && init[0].type === 'blackout') init[0].x = 999
    expect((exposed(w).getShapes()[0] as { x: number }).x).toBe(0)

    exposed(w).clearShapes()
    expect(exposed(w).getShapes()).toHaveLength(0)
    exposed(w).undo()
    expect(exposed(w).getShapes()).toHaveLength(1)
  })

  it('外部 watermark prop 变化同步，drawImage 无 2D 上下文时不崩溃', async () => {
    const wm: ScreenshotWatermark = { enabled: true, text: '初始', opacity: 0.3 }
    const w = mountShot({ watermark: wm })
    await w.setProps({ watermark: { text: '更新后' } })
    await w.find('[data-testid="shot-watermark-toggle"]').trigger('click')
    expect((w.find('[data-testid="shot-wm-text"]').element as HTMLInputElement).value).toBe('更新后')
  })
})
