// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GScreenshotAnnotator from '@/components/ui/display/GScreenshotAnnotator.vue'
import { HIGHLIGHTER_SWATCHES, type ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'
import { installCanvasMock, type CanvasMockHandle } from './fakeCanvas'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

interface ExposedApi {
  getShapes: () => ScreenshotShape[]
  setShapes: (s: ScreenshotShape[]) => void
  getExportCanvas: () => HTMLCanvasElement | null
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
    value: () => ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300, x: 0, y: 0, toJSON() { return {} } })
  })
  return w
}

function vm(w: VueWrapper): ExposedApi {
  return w.vm as unknown as ExposedApi
}

async function flush() {
  await nextTick()
  await nextTick()
}

function firePointer(el: Element, type: string, x: number, y: number) {
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
}

async function drag(w: VueWrapper, x1: number, y1: number, x2: number, y2: number) {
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

const YELLOW = HIGHLIGHTER_SWATCHES.find((s) => s.key === 'yellow')!.color
const PINK = HIGHLIGHTER_SWATCHES.find((s) => s.key === 'pink')!.color
const GREEN = HIGHLIGHTER_SWATCHES.find((s) => s.key === 'green')!.color

describe('GScreenshotAnnotator 荧光笔', () => {
  it('工具条入口与选项栏：6 色荧光色板、自定义颜色、粗细 4–48px 夹紧且独立于画笔', async () => {
    const w = mountShot()
    const toolBtn = w.find('[data-testid="shot-tool-highlighter"]')
    expect(toolBtn.exists()).toBe(true)
    expect(toolBtn.find('svg').exists()).toBe(true)
    expect(toolBtn.attributes('aria-label')).toBeTruthy()
    await toolBtn.trigger('click')

    for (const s of HIGHLIGHTER_SWATCHES) {
      const sw = w.find(`[data-testid="shot-highlighter-swatch-${s.key}"]`)
      expect(sw.exists()).toBe(true)
      expect(sw.attributes('aria-label')).toBe(s.key)
    }
    expect(w.findAll('[data-testid^="shot-highlighter-swatch-"]')).toHaveLength(6)
    expect(w.find('[data-testid="shot-highlighter-swatch-yellow"]').classes()).toContain('g-screenshot-annotator__swatch--active')
    expect(w.find('[data-testid="shot-highlighter-color"]').exists()).toBe(true)

    const range = w.find('[data-testid="shot-highlighter-width-range"]')
    expect(range.attributes('min')).toBe('4')
    expect(range.attributes('max')).toBe('48')
    expect(range.attributes('step')).toBe('1')
    expect(String((range.element as HTMLInputElement).value)).toBe('18')
    expect(String((w.find('[data-testid="shot-highlighter-width-number"]').element as HTMLInputElement).value)).toBe('18')

    await w.find('[data-testid="shot-highlighter-swatch-pink"]').trigger('click')
    expect(w.find('[data-testid="shot-highlighter-swatch-pink"]').classes()).toContain('g-screenshot-annotator__swatch--active')
    expect(w.find('[data-testid="shot-highlighter-swatch-yellow"]').classes()).not.toContain('g-screenshot-annotator__swatch--active')

    const num = w.find('[data-testid="shot-highlighter-width-number"]')
    await num.setValue('99')
    await num.trigger('change')
    expect((num.element as HTMLInputElement).value).toBe('48')
    await num.setValue('1')
    await num.trigger('change')
    expect((num.element as HTMLInputElement).value).toBe('4')
    expect(String((w.find('[data-testid="shot-highlighter-width-range"]').element as HTMLInputElement).value)).toBe('4')

    await w.find('[data-testid="shot-highlighter-width-range"]').setValue('24')
    await drag(w, 20, 60, 180, 60)
    await clickAt(w, 250, 100)
    const shapes = vm(w).getShapes()
    expect(shapes).toHaveLength(2)
    expect(shapes[0]).toMatchObject({ type: 'highlighter', color: PINK, lineWidth: 24 })
    if (shapes[0].type === 'highlighter') {
      expect(shapes[0].points[0]).toMatchObject({ x: 20, y: 60 })
      expect(shapes[0].points[shapes[0].points.length - 1]).toMatchObject({ x: 180, y: 60 })
    }
    expect(shapes[1]).toMatchObject({ type: 'highlighter', color: PINK, lineWidth: 24 })
    if (shapes[1].type === 'highlighter') expect(shapes[1].points).toHaveLength(1)

    // 普通画笔选项不受荧光笔选项影响
    await w.find('[data-testid="shot-tool-brush"]').trigger('click')
    expect(String((w.find('[data-testid="shot-brush-width-range"]').element as HTMLInputElement).value)).toBe('3')
    expect(w.find('[data-testid="shot-color-swatch-red"]').classes()).toContain('g-screenshot-annotator__swatch--active')
    expect(w.find('[data-testid="shot-highlighter-width-range"]').exists()).toBe(false)
  })

  it('选中荧光笔可移动/缩放/改荧光色与粗细且不污染默认样式，Delete 删除，导出正常', async () => {
    const w = mountShot()
    vm(w).setShapes([{
      id: 'h1', type: 'highlighter',
      points: [{ x: 20, y: 40 }, { x: 180, y: 100 }],
      color: YELLOW, lineWidth: 18
    }])
    await flush()
    expect(vm(w).getExportCanvas()).toBeTruthy()

    await w.find('[data-testid="shot-tool-select"]').trigger('click')
    await clickAt(w, 100, 70) // 点中荧光笔笔画
    expect(w.find('[data-testid="shot-highlighter-swatch-yellow"]').classes()).toContain('g-screenshot-annotator__swatch--active')
    expect(String((w.find('[data-testid="shot-highlighter-width-range"]').element as HTMLInputElement).value)).toBe('18')

    await w.find('[data-testid="shot-highlighter-swatch-green"]').trigger('click')
    await w.find('[data-testid="shot-highlighter-width-range"]').setValue('30')
    await nextTick()
    expect(vm(w).getShapes()[0]).toMatchObject({ color: GREEN, lineWidth: 30 })

    await drag(w, 100, 70, 120, 90) // 移动 +20,+20
    expect(vm(w).getShapes()[0]).toMatchObject({
      points: [{ x: 40, y: 60 }, { x: 200, y: 120 }], color: GREEN, lineWidth: 30
    })

    await drag(w, 200, 120, 240, 150) // 拖 se 控制点缩放
    expect(vm(w).getShapes()[0]).toMatchObject({
      points: [{ x: 40, y: 60 }, { x: 240, y: 150 }], color: GREEN, lineWidth: 30
    })

    // 默认样式未被选中编辑污染
    await clickAt(w, 350, 250)
    await w.find('[data-testid="shot-tool-highlighter"]').trigger('click')
    expect(w.find('[data-testid="shot-highlighter-swatch-yellow"]').classes()).toContain('g-screenshot-annotator__swatch--active')
    expect(String((w.find('[data-testid="shot-highlighter-width-range"]').element as HTMLInputElement).value)).toBe('18')

    await w.find('[data-testid="shot-tool-select"]').trigger('click')
    await clickAt(w, 140, 105)
    await w.find('[data-testid="shot-annotator"]').trigger('keydown', { key: 'Delete' })
    await flush()
    expect(vm(w).getShapes()).toHaveLength(0)
  })
})
