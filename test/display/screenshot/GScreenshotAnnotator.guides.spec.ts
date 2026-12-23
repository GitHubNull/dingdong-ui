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

interface ExposedApi {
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
  Object.defineProperty(canvas, 'getBoundingClientRect', { configurable: true, value: () => rectObj(0, 0, 400, 300) })
  return w
}

function vm(w: VueWrapper): ExposedApi {
  return w.vm as unknown as ExposedApi
}

async function flush() {
  await nextTick()
  await nextTick()
}

function firePointer(el: EventTarget, type: string, clientX: number, clientY: number, extra: PointerEventInit = {}) {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, pointerId: 1, button: 0, ...extra }))
}

describe('GScreenshotAnnotator 参考线', () => {
  it('从标尺拖出创建、选择工具拖动移动、拖回标尺/拖出画布删除、双击删除', async () => {
    const w = mountShot()
    const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLElement
    const hRuler = w.find('[data-testid="shot-ruler-horizontal"]').element as HTMLElement
    const vRuler = w.find('[data-testid="shot-ruler-vertical"]').element as HTMLElement

    // 左侧（竖向）标尺向外拖出竖向参考线，拖入画布松手保留
    firePointer(vRuler, 'pointerdown', -10, 100)
    firePointer(window, 'pointermove', 100, 50)
    await nextTick()
    let vGuide = w.find('[data-guide-axis="x"]')
    expect(vGuide.exists()).toBe(true)
    expect(vGuide.classes()).toContain('g-screenshot-annotator__guide--v')
    expect((vGuide.element as HTMLElement).style.left).toBe('100px')
    expect(w.find('[data-testid="shot-guide-tip"]').text()).toContain('X 100 px')
    firePointer(window, 'pointerup', 100, 50)
    await flush()
    expect(w.find('[data-guide-axis="x"]').exists()).toBe(true)

    // 顶部（横向）标尺向下拖出横向参考线
    firePointer(hRuler, 'pointerdown', 50, -10)
    firePointer(window, 'pointermove', 50, 80)
    firePointer(window, 'pointerup', 50, 80)
    await flush()
    const hGuideEl = w.find('[data-guide-axis="y"]')
    expect(hGuideEl.exists()).toBe(true)
    expect(hGuideEl.classes()).toContain('g-screenshot-annotator__guide--h')
    expect((hGuideEl.element as HTMLElement).style.top).toBe('80px')

    // 从标尺拖出后仍停在标尺/画布外松手 -> 不创建
    firePointer(hRuler, 'pointerdown', 60, -10)
    firePointer(window, 'pointerup', 60, -10)
    await flush()
    expect(w.findAll('[data-guide-axis]')).toHaveLength(2)

    // 绘制工具下参考线不可交互；选择工具下激活交互
    expect(w.find('[data-guide-axis="x"]').classes()).not.toContain('g-screenshot-annotator__guide--interactive')
    await w.find('[data-testid="shot-tool-select"]').trigger('click')
    expect(w.find('[data-guide-axis="x"]').classes()).toContain('g-screenshot-annotator__guide--interactive')

    // 选择工具拖动参考线移动
    vGuide = w.find('[data-guide-axis="x"]')
    firePointer(vGuide.element, 'pointerdown', 100, 50)
    firePointer(window, 'pointermove', 140, 60)
    await nextTick()
    expect((w.find('[data-guide-axis="x"]').element as HTMLElement).style.left).toBe('140px')
    firePointer(window, 'pointerup', 140, 60)
    await flush()
    expect((w.find('[data-guide-axis="x"]').element as HTMLElement).style.left).toBe('140px')

    // 竖向参考线拖回左侧标尺区域（画布外）出现删除态，松开即删除
    firePointer(w.find('[data-guide-axis="x"]').element, 'pointerdown', 140, 50)
    firePointer(window, 'pointermove', -20, 50)
    await nextTick()
    expect(w.find('[data-guide-axis="x"]').classes()).toContain('g-screenshot-annotator__guide--dying')
    expect(w.find('[data-testid="shot-guide-tip"]').text()).toContain('松开删除')
    firePointer(window, 'pointerup', -20, 50)
    await flush()
    expect(w.find('[data-guide-axis="x"]').exists()).toBe(false)
    expect(w.findAll('[data-guide-axis]')).toHaveLength(1)

    // 双击直接删除剩余参考线
    const hGuide = w.find('[data-guide-axis="y"]')
    hGuide.element.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: 50, clientY: 80 }))
    await flush()
    expect(w.findAll('[data-guide-axis]')).toHaveLength(0)

    // 画布未被参考线拖拽误触（无新增对象）
    expect(vm(w).getShapes()).toHaveLength(0)
    expect(canvas).toBeTruthy()
  })

  it('参考线拖动中按 Esc 取消：新建的移除、已存在的回到原位', async () => {
    const w = mountShot()
    const vRuler = w.find('[data-testid="shot-ruler-vertical"]').element as HTMLElement
    // 左侧竖向标尺拖出竖向参考线 x=120
    firePointer(vRuler, 'pointerdown', -10, 60)
    firePointer(window, 'pointermove', 120, 60)
    firePointer(window, 'pointerup', 120, 60)
    await flush()
    await w.find('[data-testid="shot-tool-select"]').trigger('click')

    const guide = w.find('[data-guide-axis="x"]')
    firePointer(guide.element, 'pointerdown', 120, 60)
    firePointer(window, 'pointermove', 200, 60)
    await nextTick()
    expect((w.find('[data-guide-axis="x"]').element as HTMLElement).style.left).toBe('200px')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    expect((w.find('[data-guide-axis="x"]').element as HTMLElement).style.left).toBe('120px')
  })
})

describe('GScreenshotAnnotator 吸附对齐', () => {
  it('绘制矩形靠近对象边缘时吸附并显示对齐线/标签，松手提交吸附后的几何并清除提示', async () => {
    const w = mountShot()
    vm(w).setShapes([{ id: 'a', type: 'rect', x: 100, y: 100, w: 100, h: 100, color: 'red', lineWidth: 2 }])
    await flush()
    const canvasEl = w.find('[data-testid="shot-canvas"]').element

    firePointer(canvasEl, 'pointerdown', 103, 20)
    firePointer(canvasEl, 'pointermove', 160, 60)
    await nextTick()
    const snapLine = w.find('[data-testid="shot-snap-line-x"]')
    expect(snapLine.exists()).toBe(true)
    expect(snapLine.attributes('data-snap-label')).toBe('alignLeft')
    expect(w.find('[data-testid="shot-snap-tip-x"]').text()).toBe('左对齐')
    expect(vm(w).getShapes()).toHaveLength(1)

    firePointer(canvasEl, 'pointerup', 160, 60)
    await flush()
    const shapes = vm(w).getShapes()
    expect(shapes).toHaveLength(2)
    expect(shapes[1]).toMatchObject({ type: 'rect', x: 100, y: 20, w: 57, h: 40 })
    expect(w.find('[data-testid="shot-snap-line-x"]').exists()).toBe(false)
  })

  it('按住 Alt 临时禁用吸附；工具条吸附开关可整体关闭与重新开启', async () => {
    const w = mountShot()
    vm(w).setShapes([{ id: 'a', type: 'rect', x: 100, y: 100, w: 100, h: 100, color: 'red', lineWidth: 2 }])
    await flush()
    const canvasEl = w.find('[data-testid="shot-canvas"]').element

    // Alt 按下：左缘 197 靠近对象 a 右缘 200 也不吸附
    firePointer(canvasEl, 'pointerdown', 197, 20)
    firePointer(canvasEl, 'pointermove', 240, 60, { altKey: true })
    await nextTick()
    expect(w.find('[data-testid="shot-snap-line-x"]').exists()).toBe(false)
    firePointer(canvasEl, 'pointerup', 240, 60, { altKey: true })
    await flush()
    expect(vm(w).getShapes()[1]).toMatchObject({ x: 197, y: 20, w: 43, h: 40 })

    // 吸附开关默认开启，点击关闭后不吸附不出提示
    const toggle = w.find('[data-testid="shot-snap-toggle"]')
    expect(toggle.attributes('aria-pressed')).toBe('true')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-pressed')).toBe('false')

    firePointer(canvasEl, 'pointerdown', 103, 230)
    firePointer(canvasEl, 'pointermove', 160, 270)
    await nextTick()
    expect(w.find('[data-testid="shot-snap-line-x"]').exists()).toBe(false)
    firePointer(canvasEl, 'pointerup', 160, 270)
    await flush()
    expect(vm(w).getShapes()[2]).toMatchObject({ x: 103, y: 230, w: 57, h: 40 })

    await toggle.trigger('click')
    expect(toggle.attributes('aria-pressed')).toBe('true')
  })

  it('吸附到从标尺拉出的参考线并显示参考线对齐标签', async () => {
    const w = mountShot()
    const vRuler = w.find('[data-testid="shot-ruler-vertical"]').element as HTMLElement
    const canvasEl = w.find('[data-testid="shot-canvas"]').element
    // 左侧竖向标尺拖出竖向参考线 x=300
    firePointer(vRuler, 'pointerdown', -10, 120)
    firePointer(window, 'pointermove', 300, 120)
    firePointer(window, 'pointerup', 300, 120)
    await flush()

    firePointer(canvasEl, 'pointerdown', 297, 140)
    firePointer(canvasEl, 'pointermove', 340, 180)
    await nextTick()
    const line = w.find('[data-testid="shot-snap-line-x"]')
    expect(line.exists()).toBe(true)
    expect(line.attributes('data-snap-label')).toBe('guide')
    expect(w.find('[data-testid="shot-snap-tip-x"]').text()).toBe('对齐参考线')
    firePointer(canvasEl, 'pointerup', 340, 180)
    await flush()
    expect(vm(w).getShapes()[0]).toMatchObject({ type: 'rect', x: 300, y: 140, w: 43, h: 40 })
  })
})
