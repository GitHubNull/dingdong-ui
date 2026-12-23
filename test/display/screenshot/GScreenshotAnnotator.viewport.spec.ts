// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GScreenshotAnnotator from '@/components/ui/display/GScreenshotAnnotator.vue'
import { installCanvasMock, type CanvasMockHandle } from './fakeCanvas'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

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

function rectObj(left: number, top: number, width: number, height: number) {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() { return {} } }
}

function mountShot() {
  const w = mount(GScreenshotAnnotator, {
    props: { image: sourceCanvas },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
  wrappers.push(w as VueWrapper)
  const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLCanvasElement
  Object.defineProperty(canvas, 'getBoundingClientRect', {
    configurable: true,
    value: () => rectObj(0, 0, 400, 300)
  })
  return w
}

async function flush() {
  await nextTick()
  await nextTick()
}

function mockWorkspace(w: VueWrapper, wsW: number, wsH: number, stageW = wsW, stageH = wsH) {
  const ws = w.find('[data-testid="shot-workspace"]').element as HTMLElement
  Object.defineProperty(ws, 'clientWidth', { configurable: true, value: wsW })
  Object.defineProperty(ws, 'clientHeight', { configurable: true, value: wsH })
  Object.defineProperty(ws, 'getBoundingClientRect', { configurable: true, value: () => rectObj(0, 0, wsW, wsH) })
  const stage = (w.find('[data-testid="shot-canvas"]').element as HTMLElement).parentElement as HTMLElement
  Object.defineProperty(stage, 'getBoundingClientRect', {
    configurable: true,
    value: () => rectObj(-ws.scrollLeft, -ws.scrollTop, stageW, stageH)
  })
  return { ws, stage }
}

describe('GScreenshotAnnotator 水印密度', () => {
  it('密度滑块联动横纵间距，保留 Gap X/Y 中文微调并反算密度', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-watermark-toggle"]').trigger('click')
    const density = w.find('[data-testid="shot-wm-density"]')
    expect(density.exists()).toBe(true)
    expect(density.attributes('min')).toBe('1')
    expect(density.attributes('max')).toBe('5')
    expect(density.attributes('step')).toBe('0.5')
    expect(String((density.element as HTMLInputElement).value)).toBe('3')

    await density.setValue('4')
    let emitted = w.emitted('update:watermark')!
    expect(emitted[emitted.length - 1][0]).toMatchObject({ gapX: 100, gapY: 65 })

    await w.find('[data-testid="shot-wm-density"]').setValue('2')
    emitted = w.emitted('update:watermark')!
    expect(emitted[emitted.length - 1][0]).toMatchObject({ gapX: 400, gapY: 260 })

    await w.find('[data-testid="shot-wm-density"]').setValue('5')
    emitted = w.emitted('update:watermark')!
    expect(emitted[emitted.length - 1][0]).toMatchObject({ gapX: 60, gapY: 40 })

    await w.find('[data-testid="shot-wm-gap-x"]').setValue('400')
    emitted = w.emitted('update:watermark')!
    expect(emitted[emitted.length - 1][0]).toMatchObject({ gapX: 400 })
    expect(String((w.find('[data-testid="shot-wm-density"]').element as HTMLInputElement).value)).toBe('2')
  })
})

describe('GScreenshotAnnotator 缩放、滚轮与居中', () => {
  it('± 步进按钮、百分比下拉、适应窗口 contain 与 1:1 原始尺寸', async () => {
    const w = mountShot()
    const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLCanvasElement
    mockWorkspace(w, 224, 174)
    window.dispatchEvent(new Event('resize'))
    await flush()
    // 可用 200x150，整图 400x300 → 适应窗口 contain 比例 0.5
    expect(canvas.style.width).toBe('200px')
    expect(canvas.style.height).toBe('150px')

    const select = w.find('[data-testid="shot-zoom-select"]')
    const values = Array.from(select.findAll('option')).map((o) => o.attributes('value')).filter((v) => v && v !== '')
    expect(values).toContain('0.25')
    expect(values).toContain('1.5')
    expect(values).toContain('4')

    await w.find('[data-testid="shot-zoom-in"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('268px') // 0.67 * 400
    await w.find('[data-testid="shot-zoom-out"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('200px') // 0.5

    await w.find('[data-testid="shot-zoom-select"]').setValue('1.5')
    await flush()
    expect(canvas.style.width).toBe('600px')
    await w.find('[data-testid="shot-zoom-in"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('800px') // 2x
    await w.find('[data-testid="shot-zoom-out"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('600px') // 1.5x
    await w.find('[data-testid="shot-zoom-actual"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('400px')
    expect(canvas.style.height).toBe('300px')
    await w.find('[data-testid="shot-zoom-fit"]').trigger('click')
    await flush()
    expect(canvas.style.width).toBe('200px')
  })

  it('Ctrl+滚轮按预设档位缩放并阻止默认行为，普通滚轮不缩放', async () => {
    const w = mountShot()
    const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLCanvasElement
    const ws = w.find('[data-testid="shot-workspace"]').element as HTMLElement
    const wheel = (deltaY: number, ctrlKey = false) => {
      const ev = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true })
      Object.defineProperty(ev, 'ctrlKey', { value: ctrlKey })
      return ev
    }
    const zoomIn = wheel(-120, true)
    ws.dispatchEvent(zoomIn)
    await flush()
    expect(zoomIn.defaultPrevented).toBe(true)
    expect(canvas.style.width).toBe('500px') // fit(1) → 1.25x

    ws.dispatchEvent(wheel(120, true))
    await flush()
    expect(canvas.style.width).toBe('400px') // 1x

    const plain = wheel(-120)
    ws.dispatchEvent(plain)
    await flush()
    expect(plain.defaultPrevented).toBe(false)
    expect(canvas.style.width).toBe('400px')
  })

  it('回到中心按钮将视口滚动到截图正中', async () => {
    const w = mountShot()
    const { ws } = mockWorkspace(w, 400, 300, 800, 600)
    await w.find('[data-testid="shot-zoom-select"]').setValue('2')
    await flush()
    await w.find('[data-testid="shot-center-view"]').trigger('click')
    await flush()
    expect(ws.scrollLeft).toBe(200) // 200*2 - 400/2
    expect(ws.scrollTop).toBe(150) // 150*2 - 300/2
  })
})

describe('GScreenshotAnnotator 标尺与小地图', () => {
  it('有底图时渲染顶部/左侧标尺与角块，刻度区域随工作区尺寸更新', async () => {
    const w = mountShot()
    expect(w.find('[data-testid="shot-ruler-corner"]').exists()).toBe(true)
    const hRuler = w.find('[data-testid="shot-ruler-horizontal"]')
    const vRuler = w.find('[data-testid="shot-ruler-vertical"]')
    expect(hRuler.exists()).toBe(true)
    expect(vRuler.exists()).toBe(true)
    mockWorkspace(w, 824, 624)
    window.dispatchEvent(new Event('resize'))
    await flush()
    expect((hRuler.element as HTMLElement).style.width).toBe('824px')
    expect((hRuler.element as HTMLElement).style.height).toBe('18px')
    expect((vRuler.element as HTMLElement).style.width).toBe('18px')
    expect((vRuler.element as HTMLElement).style.height).toBe('624px')
  })

  it('小地图渲染缩略画布，点击/拖动跳转视口，折叠按钮可收起与展开', async () => {
    const w = mountShot()
    const { ws } = mockWorkspace(w, 400, 300, 800, 600)
    await w.find('[data-testid="shot-zoom-select"]').setValue('2')
    await flush()
    const minimap = w.find('[data-testid="shot-minimap"]')
    const mmCanvas = w.find('[data-testid="shot-minimap-canvas"]').element as HTMLCanvasElement
    expect(minimap.exists()).toBe(true)
    expect((mmCanvas.style.width)).toBe('176px')
    Object.defineProperty(mmCanvas, 'getBoundingClientRect', { configurable: true, value: () => rectObj(0, 0, 100, 75) })

    mmCanvas.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 50, clientY: 37.5, pointerId: 1 }))
    await flush()
    expect(ws.scrollLeft).toBe(200) // 图像点 (200,150) 居中
    expect(ws.scrollTop).toBe(150)

    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 25, clientY: 18.75, pointerId: 1 }))
    await flush()
    expect(ws.scrollLeft).toBe(0)
    expect(ws.scrollTop).toBe(0)
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 25, clientY: 18.75, pointerId: 1 }))

    await w.find('[data-testid="shot-minimap-toggle"]').trigger('click')
    expect(minimap.classes()).toContain('g-screenshot-annotator__minimap--collapsed')
    expect(mmCanvas.style.display).toBe('none')
    await w.find('[data-testid="shot-minimap-toggle"]').trigger('click')
    expect(mmCanvas.style.display).toBe('')
  })
})
