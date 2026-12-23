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
  clearShapes: () => void
  undo: () => void
  redo: () => void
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

function firePointer(el: Element, type: string, x: number, y: number) {
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
}

function fireDblClick(el: Element, x: number, y: number) {
  el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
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

async function pickTool(w: VueWrapper, tool: string) {
  await w.find(`[data-testid="shot-tool-${tool}"]`).trigger('click')
}

describe('GScreenshotAnnotator 选择与编辑', () => {
  it('选择工具点选任意对象显示对应选项栏，点击空白取消选中', async () => {
    const w = mountShot()
    await drag(w, 10, 10, 100, 80) // rect
    await pickTool(w, 'counter')
    await clickAt(w, 200, 50) // counter
    await pickTool(w, 'select')

    await clickAt(w, 50, 40) // 选中矩形
    expect(w.find('[data-testid="shot-color-swatch-red"]').exists()).toBe(true)
    expect(w.find('[data-testid="shot-line-width-range"]').exists()).toBe(true)

    await clickAt(w, 200, 50) // 选中序号
    expect(w.find('[data-testid="shot-counter-pair-blue"]').exists()).toBe(true)
    expect(w.find('[data-testid="shot-color-swatch-red"]').exists()).toBe(false)

    await clickAt(w, 350, 250) // 点空白取消选中
    expect(w.find('[data-testid="shot-counter-pair-blue"]').exists()).toBe(false)
    expect(w.find('[data-testid="shot-color-swatch-red"]').exists()).toBe(false)
  })

  it('选中后可拖动移动与拖控制点缩放，撤销/重做保持选中且对象可再编辑', async () => {
    const w = mountShot()
    await drag(w, 10, 10, 100, 80) // rect x10 y10 w90 h70
    await pickTool(w, 'select')
    await clickAt(w, 50, 40)
    await drag(w, 50, 40, 80, 70) // 移动 +30,+30
    let shape = vm(w).getShapes()[0]
    expect(shape).toMatchObject({ x: 40, y: 40, w: 90, h: 70 })

    vm(w).undo()
    await nextTick()
    shape = vm(w).getShapes()[0]
    expect(shape).toMatchObject({ x: 10, y: 10, w: 90, h: 70 })
    expect(w.find('[data-testid="shot-color-swatch-red"]').exists()).toBe(true) // 撤销后仍保持选中

    // 仍选中时拖 se 控制点 (100,80) -> (140,110)
    await drag(w, 100, 80, 140, 110)
    shape = vm(w).getShapes()[0]
    expect(shape).toMatchObject({ x: 10, y: 10, w: 130, h: 100 })

    vm(w).undo()
    await nextTick()
    expect(vm(w).getShapes()[0]).toMatchObject({ w: 90, h: 70 })
    vm(w).redo()
    await nextTick()
    expect(vm(w).getShapes()[0]).toMatchObject({ w: 130, h: 100 })
  })

  it('折线箭头选中后拖端点按新端点重生正交两折，属性栏只改选中对象不改默认样式', async () => {
    const w = mountShot()
    await pickTool(w, 'arrow')
    await w.find('[data-testid="shot-line-style-polyline"]').trigger('click')
    await drag(w, 20, 20, 200, 120) // H-V-H: [20,20],[110,20],[110,120],[200,120]
    await pickTool(w, 'select')
    await clickAt(w, 65, 20) // 点中第一段选中折线
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').exists()).toBe(true)
    expect(w.find('[data-testid="shot-line-style-polyline"]').classes()).toContain('g-screenshot-annotator__seg-btn--active')

    // 拖终点手柄 (200,120) -> (260,160)
    await drag(w, 200, 120, 260, 160)
    const poly = vm(w).getShapes()[0]
    expect(poly.type).toBe('arrow')
    if (poly.type === 'arrow') {
      expect(poly.points).toEqual([{ x: 20, y: 20 }, { x: 140, y: 20 }, { x: 140, y: 160 }, { x: 260, y: 160 }])
      expect(poly.lineStyle).toBe('polyline')
    }

    await w.find('[data-testid="shot-arrow-head-circle"]').trigger('click')
    const changed = vm(w).getShapes()[0]
    if (changed.type === 'arrow') expect(changed.head).toBe('circle')

    // 取消选中后切回箭头工具，默认端头仍为 triangle（选中编辑不污染默认样式）
    await clickAt(w, 350, 250)
    await pickTool(w, 'arrow')
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').classes()).toContain('g-screenshot-annotator__seg-btn--active')
    await drag(w, 30, 220, 120, 240)
    const fresh = vm(w).getShapes()[1]
    if (fresh.type === 'arrow') {
      expect(fresh.head).toBe('triangle')
      expect(fresh.lineStyle).toBe('polyline') // 工具默认线型仍为此前选中的 polyline，未被选中编辑覆盖
    }
  })

  it('序号标记：选中改配色只影响该对象、拖动移动、双击改编号、Delete 删除并清除选中', async () => {
    const w = mountShot()
    await pickTool(w, 'counter')
    await clickAt(w, 50, 50)
    await clickAt(w, 120, 50)
    await pickTool(w, 'select')
    await clickAt(w, 50, 50) // 选中序号 1

    await w.find('[data-testid="shot-counter-pair-yellow"]').trigger('click')
    let list = vm(w).getShapes()
    expect(list[0]).toMatchObject({
      bgColor: 'rgb(var(--c-yellow-300, 253 224 71))',
      color: 'rgb(var(--c-gray-900, 17 24 39))'
    })
    expect(list[1]).toMatchObject({
      bgColor: 'rgb(var(--c-blue-500, 59 130 246))',
      color: 'rgb(var(--c-white, 255 255 255))'
    })

    // 默认样式未被修改：新放置的第 3 个序号仍是默认蓝色
    await pickTool(w, 'counter')
    await clickAt(w, 200, 50)
    list = vm(w).getShapes()
    expect(list[2]).toMatchObject({
      value: 3,
      bgColor: 'rgb(var(--c-blue-500, 59 130 246))',
      color: 'rgb(var(--c-white, 255 255 255))'
    })

    await pickTool(w, 'select')
    await drag(w, 50, 50, 80, 90) // 按下即选中序号 1 并拖动移动
    list = vm(w).getShapes()
    expect(list[0]).toMatchObject({ x: 80, y: 90 })

    // 双击序号弹出编号编辑器并确认
    fireDblClick(w.find('[data-testid="shot-canvas"]').element, 80, 90)
    await nextTick()
    const input = w.find('[data-testid="shot-counter-input"]')
    expect(input.exists()).toBe(true)
    await input.setValue('7')
    await w.find('[data-testid="shot-counter-confirm"]').trigger('click')
    await nextTick()
    expect(vm(w).getShapes()[0]).toMatchObject({ value: 7 })

    // Delete 删除选中序号并清除选中态
    await w.find('[data-testid="shot-annotator"]').trigger('keydown', { key: 'Delete' })
    await nextTick()
    expect(vm(w).getShapes()).toHaveLength(2)
    expect(vm(w).getShapes().every((s) => s.type === 'counter' && s.value !== 7)).toBe(true)
    expect(w.find('[data-testid="shot-counter-pair-yellow"]').exists()).toBe(false)
  })

  it('文字：选中后改字号、双击改文案保持同 id，切换绘制工具自动取消选中', async () => {
    const w = mountShot()
    await pickTool(w, 'text')
    await clickAt(w, 50, 100)
    await w.find('[data-testid="shot-text-input"]').setValue('原文')
    await w.find('[data-testid="shot-text-confirm"]').trigger('click')
    await nextTick()
    const firstId = vm(w).getShapes()[0].id

    await pickTool(w, 'select')
    await clickAt(w, 60, 105) // 选中文字
    const fontInput = w.find('[data-testid="shot-font-size"]')
    expect(fontInput.exists()).toBe(true)
    await fontInput.setValue('28')
    await nextTick()
    const resized = vm(w).getShapes()[0]
    expect(resized).toMatchObject({ id: firstId, fontSize: 28, text: '原文' })

    fireDblClick(w.find('[data-testid="shot-canvas"]').element, 60, 105)
    await nextTick()
    const ta = w.find('[data-testid="shot-text-input"]')
    expect(ta.exists()).toBe(true)
    expect((ta.element as HTMLTextAreaElement).value).toBe('原文')
    await ta.setValue('改后')
    await w.find('[data-testid="shot-text-confirm"]').trigger('click')
    await nextTick()
    expect(vm(w).getShapes()).toHaveLength(1)
    expect(vm(w).getShapes()[0]).toMatchObject({ id: firstId, text: '改后' })

    await pickTool(w, 'arrow') // 切换绘制工具取消选中
    expect(w.find('[data-testid="shot-font-size"]').exists()).toBe(false)
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').exists()).toBe(true)
  })

  it('选中已有双向箭头可单独设置起点端头，起点缺省跟随终点，不改工具默认样式', async () => {
    const w = mountShot()
    vm(w).setShapes([{
      id: 'a1', type: 'arrow', points: [{ x: 30, y: 60 }, { x: 180, y: 60 }],
      direction: 'both', head: 'circle', lineStyle: 'straight',
      color: 'rgb(var(--c-red-500, 239 68 68))', lineWidth: 2
    }])
    await nextTick()
    await pickTool(w, 'select')
    await clickAt(w, 105, 60) // 选中箭头
    expect(w.find('[data-testid="shot-arrow-start-head-circle"]').classes()).toContain('g-screenshot-annotator__seg-btn--active')

    await w.find('[data-testid="shot-arrow-start-head-square"]').trigger('click')
    const edited = vm(w).getShapes()[0]
    expect(edited).toMatchObject({ direction: 'both', head: 'circle', startHead: 'square' })

    // 取消选中并切回箭头工具：工具默认方向仍为 single，无起点端头组，头默认 triangle
    await clickAt(w, 350, 250)
    await pickTool(w, 'arrow')
    expect(w.find('[data-testid="shot-arrow-start-head-group"]').exists()).toBe(false)
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').classes()).toContain('g-screenshot-annotator__seg-btn--active')
  })

  it('重叠对象按最上层选中，撤销后保持选中可继续编辑，Backspace 删除选中对象', async () => {
    const w = mountShot()
    await drag(w, 10, 10, 120, 100) // rect1
    await drag(w, 60, 40, 160, 120) // rect2（上层）
    await pickTool(w, 'select')

    // rect2 创建时左缘 60 距 rect1 水平中心 65 在 6px 内被吸附至 x=65
    let list = vm(w).getShapes()
    expect(list[1]).toMatchObject({ x: 65, y: 40, w: 100, h: 80 })

    await drag(w, 90, 70, 120, 100) // 点中重叠区：选中最上层 rect2 并右移 (30,30)，右缘 195 吸附至画布水平中线 200
    list = vm(w).getShapes()
    expect(list[0]).toMatchObject({ x: 10, y: 10, w: 110, h: 90 })
    expect(list[1]).toMatchObject({ x: 100, y: 70, w: 100, h: 80 })

    vm(w).undo()
    await nextTick()
    list = vm(w).getShapes()
    expect(list[1]).toMatchObject({ x: 65, y: 40 })
    // 撤销后仍保持选中：可直接再次拖动
    await drag(w, 90, 70, 120, 100)
    expect(vm(w).getShapes()[1]).toMatchObject({ x: 100, y: 70 })

    await w.find('[data-testid="shot-annotator"]').trigger('keydown', { key: 'Backspace' })
    await nextTick()
    list = vm(w).getShapes()
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ x: 10, y: 10, w: 110, h: 90 })
  })
})
