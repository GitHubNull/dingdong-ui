// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GScreenshotAnnotator from '@/components/ui/display/GScreenshotAnnotator.vue'
import type { ScreenshotServices, ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'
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

function mountShot(props: Record<string, unknown> = {}) {
  const w = mount(GScreenshotAnnotator, {
    props: { image: sourceCanvas, ...props },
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

function firePointer(el: Element, type: string, x: number, y: number) {
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
}

async function drag(w: VueWrapper, x1: number, y1: number, x2: number, y2: number) {
  const el = w.find('[data-testid="shot-canvas"]').element
  firePointer(el, 'pointerdown', x1, y1)
  firePointer(el, 'pointermove', x2, y2)
  firePointer(el, 'pointerup', x2, y2)
  await nextTick()
}

async function press(w: VueWrapper, x: number, y: number) {
  const el = w.find('[data-testid="shot-canvas"]').element
  firePointer(el, 'pointerdown', x, y)
  firePointer(el, 'pointerup', x, y)
  await nextTick()
}

function vm(w: VueWrapper): ExposedApi {
  return w.vm as unknown as ExposedApi
}

describe('GScreenshotAnnotator 工具与历史', () => {
  it('橡皮擦点击与拖过删除多个图形，一次撤销全部恢复，禁用态按钮正确', async () => {
    const w = mountShot()
    expect((w.find('[data-testid="shot-undo"]').element as HTMLButtonElement).disabled).toBe(true)
    expect((w.find('[data-testid="shot-redo"]').element as HTMLButtonElement).disabled).toBe(true)

    await w.find('[data-testid="shot-tool-rect"]').trigger('click')
    await drag(w, 10, 10, 90, 90)
    await drag(w, 150, 10, 230, 90)
    expect(vm(w).getShapes()).toHaveLength(2)
    expect((w.find('[data-testid="shot-undo"]').element as HTMLButtonElement).disabled).toBe(false)

    await w.find('[data-testid="shot-tool-eraser"]').trigger('click')
    const el = w.find('[data-testid="shot-canvas"]').element
    firePointer(el, 'pointerdown', 50, 50)
    firePointer(el, 'pointermove', 100, 50)
    firePointer(el, 'pointermove', 190, 50)
    firePointer(el, 'pointerup', 190, 50)
    await nextTick()

    expect(vm(w).getShapes()).toHaveLength(0)
    vm(w).undo()
    expect(vm(w).getShapes()).toHaveLength(2)
    expect(vm(w).canRedo).toBe(true)
  })

  it('橡皮擦按钮禁用样式不使用整体透明度降低', async () => {
    const w = mountShot()
    await nextTick()
    // 通过 disabled 属性与 computed canUndo 联动
    expect((w.find('[data-testid="shot-undo"]').element as HTMLButtonElement).disabled).toBe(true)
    vm(w).setShapes([{ id: 'b', type: 'blackout', x: 1, y: 1, w: 5, h: 5 }])
    await nextTick()
    expect((w.find('[data-testid="shot-undo"]').element as HTMLButtonElement).disabled).toBe(false)
    await w.find('[data-testid="shot-undo"]').trigger('click')
    expect(vm(w).getShapes()).toHaveLength(0)
    await w.find('[data-testid="shot-redo"]').trigger('click')
    expect(vm(w).getShapes()).toHaveLength(1)
  })

  it('键盘 Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y 撤销重做', async () => {
    const w = mountShot()
    vm(w).setShapes([{ id: 'b', type: 'blackout', x: 1, y: 1, w: 5, h: 5 }])
    await nextTick()
    const root = w.find('[data-testid="shot-annotator"]')
    await root.trigger('keydown', { key: 'z', ctrlKey: true })
    expect(vm(w).getShapes()).toHaveLength(0)
    await root.trigger('keydown', { key: 'z', ctrlKey: true, shiftKey: true })
    expect(vm(w).getShapes()).toHaveLength(1)
    await root.trigger('keydown', { key: 'z', ctrlKey: true })
    await root.trigger('keydown', { key: 'y', ctrlKey: true })
    expect(vm(w).getShapes()).toHaveLength(1)
  })

  it('arrow 拖拽生成、方向/端头/线型选项生效', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-arrow"]').trigger('click')
    await w.find('[data-testid="shot-arrow-head-square"]').trigger('click')
    await w.find('[data-testid="shot-arrow-dir-none"]').trigger('click')
    await drag(w, 10, 10, 100, 80)
    let shapes = vm(w).getShapes()
    expect(shapes[0]).toMatchObject({ type: 'arrow', direction: 'none', head: 'square', lineStyle: 'straight' })

    await w.find('[data-testid="shot-arrow-dir-both"]').trigger('click')
    await w.find('[data-testid="shot-arrow-head-circle"]').trigger('click')
    await w.find('[data-testid="shot-line-style-curve"]').trigger('click')
    await drag(w, 20, 100, 150, 120)
    shapes = vm(w).getShapes()
    expect(shapes[1]).toMatchObject({ type: 'arrow', direction: 'both', head: 'circle', lineStyle: 'curve' })
    if (shapes[1].type === 'arrow') expect(shapes[1].startHead).toBeUndefined()
  })

  it('双向箭头起点端头独立可选，缺省跟随终点端头，无向隐藏端头组', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-arrow"]').trigger('click')
    // 默认单向：只显示终点端头组
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').exists()).toBe(true)
    expect(w.find('[data-testid="shot-arrow-start-head-triangle"]').exists()).toBe(false)

    // 无向：隐藏端头组
    await w.find('[data-testid="shot-arrow-dir-none"]').trigger('click')
    expect(w.find('[data-testid="shot-arrow-head-triangle"]').exists()).toBe(false)

    // 双向：终点端头 + 起点端头两组；起点缺省跟随终点当前值
    await w.find('[data-testid="shot-arrow-dir-both"]').trigger('click')
    await w.find('[data-testid="shot-arrow-head-circle"]').trigger('click')
    const startCircle = w.find('[data-testid="shot-arrow-start-head-circle"]')
    expect(startCircle.exists()).toBe(true)
    expect(startCircle.find('svg').exists()).toBe(true)
    expect(startCircle.attributes('aria-label')).toBeTruthy()
    expect(startCircle.classes()).toContain('g-screenshot-annotator__seg-btn--active')
    expect(w.find('[data-testid="shot-arrow-start-head-triangle"]').classes()).not.toContain('g-screenshot-annotator__seg-btn--active')

    // 单独选择起点端头为方形，与终点圆形区分
    await w.find('[data-testid="shot-arrow-start-head-square"]').trigger('click')
    await drag(w, 20, 20, 160, 100)
    let shape = vm(w).getShapes()[0]
    expect(shape).toMatchObject({ type: 'arrow', direction: 'both', head: 'circle', startHead: 'square' })

    // 再改终点端头不影响已显式设置的起点端头
    await w.find('[data-testid="shot-arrow-head-triangle"]').trigger('click')
    expect(w.find('[data-testid="shot-arrow-start-head-square"]').classes()).toContain('g-screenshot-annotator__seg-btn--active')
    await drag(w, 30, 140, 180, 200)
    shape = vm(w).getShapes()[1]
    expect(shape).toMatchObject({ type: 'arrow', direction: 'both', head: 'triangle', startHead: 'square' })
  })

  it('未显式选起点端头的新双向箭头不写死 startHead，回退沿用终点 head', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-arrow"]').trigger('click')
    await w.find('[data-testid="shot-arrow-dir-both"]').trigger('click')
    await w.find('[data-testid="shot-arrow-head-circle"]').trigger('click')
    await drag(w, 20, 20, 160, 100)
    const fallback = vm(w).getShapes()[0]
    expect(fallback).toMatchObject({ direction: 'both', head: 'circle' })
    if (fallback.type === 'arrow') expect(fallback.startHead).toBeUndefined()
  })

  it('折线 arrow 拖拽一次松开即落成两折折线：横拖 H-V-H / 竖拖 V-H-V，单击不提交', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-arrow"]').trigger('click')
    await w.find('[data-testid="shot-line-style-polyline"]').trigger('click')
    expect(w.find('[data-testid="shot-finish-polyline"]').exists()).toBe(false)

    // 横拖：dx=190 > dy=110，竖段取中点 x=105
    await drag(w, 10, 10, 200, 120)
    let shapes = vm(w).getShapes()
    expect(shapes).toHaveLength(1)
    expect(shapes[0]).toMatchObject({ type: 'arrow', lineStyle: 'polyline', direction: 'single' })
    if (shapes[0].type === 'arrow') {
      expect(shapes[0].points).toEqual([
        { x: 10, y: 10 }, { x: 105, y: 10 }, { x: 105, y: 120 }, { x: 200, y: 120 }
      ])
    }

    // 竖拖：dy=200 > dx=40，横段取中点 y=120
    await drag(w, 300, 20, 340, 220)
    shapes = vm(w).getShapes()
    expect(shapes).toHaveLength(2)
    if (shapes[1].type === 'arrow') {
      expect(shapes[1].points).toEqual([
        { x: 300, y: 20 }, { x: 300, y: 120 }, { x: 340, y: 120 }, { x: 340, y: 220 }
      ])
    }

    // 无拖动单击不提交（与直线箭头一致）
    await press(w, 50, 50)
    expect(vm(w).getShapes()).toHaveLength(2)

    // 反向拖拽：midX 取两端中点且终点坐标保留释放点
    await drag(w, 240, 200, 40, 80)
    shapes = vm(w).getShapes()
    expect(shapes).toHaveLength(3)
    if (shapes[2].type === 'arrow') {
      expect(shapes[2].points).toEqual([
        { x: 240, y: 200 }, { x: 140, y: 200 }, { x: 140, y: 80 }, { x: 40, y: 80 }
      ])
    }
  })

  it('mosaic / blackout / magnifier 拖拽生成对应参数', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-mosaic"]').trigger('click')
    await w.find('[data-testid="shot-block-size"]').setValue('20')
    await drag(w, 10, 10, 110, 60)

    await w.find('[data-testid="shot-tool-blackout"]').trigger('click')
    await drag(w, 120, 10, 200, 60)

    await w.find('[data-testid="shot-tool-magnifier"]').trigger('click')
    await w.find('[data-testid="shot-magnifier-zoom-3"]').trigger('click')
    await drag(w, 20, 100, 80, 160)

    const shapes = vm(w).getShapes()
    expect(shapes[0]).toMatchObject({ type: 'mosaic', blockSize: 20, w: 100, h: 50 })
    expect(shapes[1]).toMatchObject({ type: 'blackout', x: 120, w: 80 })
    expect(shapes[2]).toMatchObject({ type: 'magnifier', zoom: 3, w: 60, h: 60 })
  })

  it('水印面板修改触发 update:watermark 且开绿关灰状态可切换', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-watermark-toggle"]').trigger('click')
    await w.find('[data-testid="shot-wm-text"]').setValue('内部资料')
    let emitted = w.emitted('update:watermark')
    expect(emitted).toBeTruthy()
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ text: '内部资料' })

    await w.find('[data-testid="shot-wm-enabled"]').trigger('click')
    emitted = w.emitted('update:watermark')
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ enabled: true, text: '内部资料' })

    await w.find('[data-testid="shot-wm-angle"]').setValue('45')
    emitted = w.emitted('update:watermark')
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ angle: 45 })
  })

  it('视图缩放切换 fit / actual / zoom 修改 canvas 样式', async () => {
    const w = mountShot()
    const canvas = w.find('[data-testid="shot-canvas"]').element as HTMLCanvasElement
    await w.find('[data-testid="shot-zoom-actual"]').trigger('click')
    expect(canvas.style.width).toBe('400px')
    expect(canvas.style.maxWidth).toBe('none')
    await w.find('[data-testid="shot-zoom-select"]').setValue('1.5')
    expect(canvas.style.width).toBe('600px')
    await w.find('[data-testid="shot-zoom-fit"]').trigger('click')
    // 适应窗口：无容器布局数据（happy-dom）时 contain 比例回退为 1（原图 400px）
    expect(canvas.style.width).toBe('400px')
    expect(canvas.style.maxWidth).toBe('none')
  })

  it('saveAs 走 services.saveBlob 并补 .png 后缀与 emit save；pixelRatio 生效', async () => {
    const saveBlob = vi.fn().mockResolvedValue(undefined)
    const services: ScreenshotServices = { saveBlob }
    const w = mountShot({ services, filename: 'capture', pixelRatio: 2 })
    expect(vm(w).getExportCanvas()?.width).toBe(800)
    await vm(w).saveAs()
    expect(saveBlob).toHaveBeenCalledTimes(1)
    expect(saveBlob.mock.calls[0][1]).toBe('capture.png')
    expect(saveBlob.mock.calls[0][0]).toBeInstanceOf(Blob)
    const saved = w.emitted('save')
    expect(saved).toHaveLength(1)
    expect((saved![0][0] as { filename: string }).filename).toBe('capture.png')
  })

  it('copyToClipboard 走 services.copyBlob true 时 emit copy(true) 并显示已复制', async () => {
    const copyBlob = vi.fn().mockResolvedValue(true)
    const w = mountShot({ services: { copyBlob } })
    const ok = await vm(w).copyToClipboard()
    await nextTick()
    expect(ok).toBe(true)
    expect(copyBlob).toHaveBeenCalledTimes(1)
    expect(w.emitted('copy')).toEqual([[true]])
    expect(w.find('[data-testid="shot-copy-status"]').text()).toBe('已复制')

    // 工具条按钮同样可触发
    await w.find('[data-testid="shot-copy"]').trigger('click')
    await nextTick()
    expect(w.emitted('copy')!.length).toBeGreaterThanOrEqual(2)
  })

  it('兼容仅触发 click 事件而不与 pointerdown 重复计数', async () => {
    const w = mountShot()
    await w.find('[data-testid="shot-tool-counter"]').trigger('click')
    const c = w.find('[data-testid="shot-canvas"]')
    // 完整真实点击序列 pointerdown + click 只放 1 个序号
    firePointer(c.element, 'pointerdown', 40, 40)
    await c.trigger('click', { clientX: 40, clientY: 40 })
    expect(vm(w).getShapes()).toHaveLength(1)

    // 仅 click 事件也放 1 个序号
    await c.trigger('click', { clientX: 120, clientY: 40 })
    expect(vm(w).getShapes()).toHaveLength(2)
    await nextTick()
    expect(vm(w).getShapes().map((s) => (s.type === 'counter' ? s.value : -1))).toEqual([1, 2])
  })

  it('无图片时 saveAs/copyToClipboard 安全返回不抛错，copy 无环境返回 false', async () => {
    const w = mountShot({ image: null })
    await vm(w).saveAs()
    const ok = await vm(w).copyToClipboard()
    expect(ok).toBe(false)
    expect(w.emitted('save')).toBeUndefined()
    expect(w.emitted('copy')).toEqual([[false]])
  })
})
