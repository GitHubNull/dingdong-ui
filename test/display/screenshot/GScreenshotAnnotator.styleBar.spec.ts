// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GScreenshotAnnotator from '@/components/ui/display/GScreenshotAnnotator.vue'
import type { ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'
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

function mountShot(props: Record<string, unknown> = {}) {
  const w = mount(GScreenshotAnnotator, {
    props: { image: sourceCanvas, ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
  wrappers.push(w as VueWrapper)
  return w
}

function shapes(w: ReturnType<typeof mountShot>): ScreenshotShape[] {
  return (w.vm as unknown as { getShapes: () => ScreenshotShape[] }).getShapes()
}

function firePointer(el: Element, type: string, clientX: number, clientY: number) {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY, pointerId: 1, button: 0 }))
}

async function clickCanvasAt(w: ReturnType<typeof mountShot>, clientX: number, clientY: number) {
  const el = w.find('[data-testid="shot-canvas"]').element
  firePointer(el, 'pointerdown', clientX, clientY)
  firePointer(el, 'pointerup', clientX, clientY)
  await nextTick()
}

describe('GScreenshotAnnotator 选项栏增强', () => {
  it('画笔线宽独立于描边线宽，范围 1~40 且滑块步进为 1', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-line-width-range"]').setValue('6')

    await w.find('[data-testid="shot-tool-brush"]').trigger('click')
    const range = w.find('[data-testid="shot-brush-width-range"]')
    expect(range.attributes('min')).toBe('1')
    expect(range.attributes('max')).toBe('40')
    expect(range.attributes('step')).toBe('1')
    expect(w.find('[data-testid="shot-line-width-range"]').exists()).toBe(false)

    await range.setValue('24')
    const el = w.find('[data-testid="shot-canvas"]').element
    firePointer(el, 'pointerdown', 20, 20)
    firePointer(el, 'pointermove', 50, 40)
    firePointer(el, 'pointerup', 80, 60)
    await nextTick()

    const list = shapes(w)
    expect(list).toHaveLength(1)
    if (list[0].type === 'brush') expect(list[0].lineWidth).toBe(24)

    await w.find('[data-testid="shot-brush-width-number"]').setValue('99')
    await w.find('[data-testid="shot-brush-width-number"]').trigger('change')
    expect((w.find('[data-testid="shot-brush-width-number"]').element as HTMLInputElement).value).toBe('40')

    await w.find('[data-testid="shot-tool-rect"]').trigger('click')
    expect(String((w.find('[data-testid="shot-line-width-range"]').element as HTMLInputElement).value)).toBe('6')
  })

  it('描边线宽滑块范围 1~20 且数字输入手动修改后自动夹紧', async () => {
    const w = mountShot()
    const range = w.find('[data-testid="shot-line-width-range"]')
    expect(range.attributes('min')).toBe('1')
    expect(range.attributes('max')).toBe('20')
    expect(range.attributes('step')).toBe('1')

    const num = w.find('[data-testid="shot-line-width-number"]')
    await num.setValue('99')
    await num.trigger('change')
    expect((w.find('[data-testid="shot-line-width-number"]').element as HTMLInputElement).value).toBe('20')

    await w.find('[data-testid="shot-line-width-number"]').setValue('0')
    await w.find('[data-testid="shot-line-width-number"]').trigger('change')
    expect((w.find('[data-testid="shot-line-width-number"]').element as HTMLInputElement).value).toBe('1')

    await w.find('[data-testid="shot-line-width-range"]').setValue('8')
    await w.find('[data-testid="shot-tool-rect"]').trigger('click')
    firePointer(w.find('[data-testid="shot-canvas"]').element, 'pointerdown', 10, 10)
    firePointer(w.find('[data-testid="shot-canvas"]').element, 'pointerup', 80, 70)
    await nextTick()
    expect(shapes(w)[0]).toMatchObject({ type: 'rect', lineWidth: 8 })
  })

  it('序号配色对一次设置底纹与文字色、只影响后续放置的序号且不显示单色选择器', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-counter"]').trigger('click')
    expect(w.find('[data-testid="shot-color-input"]').exists()).toBe(false)
    expect(w.findAll('[data-testid^="shot-counter-pair-"]')).toHaveLength(8)

    await clickCanvasAt(w, 40, 40)
    expect(shapes(w)[0]).toMatchObject({
      type: 'counter',
      bgColor: 'rgb(var(--c-blue-500, 59 130 246))',
      color: 'rgb(var(--c-white, 255 255 255))'
    })

    await w.find('[data-testid="shot-counter-pair-yellow"]').trigger('click')
    expect(w.find('[data-testid="shot-counter-pair-yellow"]').classes()).toContain('g-screenshot-annotator__pair--active')
    await clickCanvasAt(w, 120, 40)

    await w.find('[data-testid="shot-counter-pair-white"]').trigger('click')
    await clickCanvasAt(w, 200, 40)

    const list = shapes(w)
    expect(list[0]).toMatchObject({
      bgColor: 'rgb(var(--c-blue-500, 59 130 246))',
      color: 'rgb(var(--c-white, 255 255 255))'
    })
    expect(list[1]).toMatchObject({
      value: 2,
      bgColor: 'rgb(var(--c-yellow-300, 253 224 71))',
      color: 'rgb(var(--c-gray-900, 17 24 39))'
    })
    expect(list[2]).toMatchObject({
      value: 3,
      bgColor: 'rgb(var(--c-white, 255 255 255))',
      color: 'rgb(var(--c-gray-900, 17 24 39))'
    })
  })

  it('箭头三组选项均为分段纯图标按钮并带中文 aria-label', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-arrow"]').trigger('click')
    const ids = [
      ...['none', 'single', 'both'].map((d) => `shot-arrow-dir-${d}`),
      ...['triangle', 'circle', 'square'].map((h) => `shot-arrow-head-${h}`),
      ...['straight', 'curve', 'polyline'].map((s) => `shot-line-style-${s}`)
    ]
    for (const id of ids) {
      const btn = w.find(`[data-testid="${id}"]`)
      expect(btn.exists()).toBe(true)
      expect(btn.find('svg').exists()).toBe(true)
      expect(btn.text()).toBe('')
      expect(btn.attributes('aria-label')).toBeTruthy()
      expect(btn.classes()).toContain('g-screenshot-annotator__seg-btn')
    }
  })

  it('fill 模式挂载撑满修饰类', async () => {
    const w = mountShot({ fill: true })
    expect(w.find('[data-testid="shot-annotator"]').classes()).toContain('g-screenshot-annotator--fill')
  })
})
