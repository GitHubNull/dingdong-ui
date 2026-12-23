// @vitest-environment happy-dom
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpScreenshotHost from '@/components/ui/display/GHttpScreenshotHost.vue'
import { installCanvasMock, type CanvasMockHandle } from './fakeCanvas'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

let mock: CanvasMockHandle
let sourceCanvas: HTMLCanvasElement

beforeEach(() => {
  mock = installCanvasMock()
  sourceCanvas = document.createElement('canvas')
  sourceCanvas.width = 400
  sourceCanvas.height = 300
})

afterEach(() => {
  document.body.innerHTML = ''
  mock.restore()
})

async function mountHost(modelValue = true) {
  const w = mount(GHttpScreenshotHost, {
    props: { modelValue, image: sourceCanvas },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
  await nextTick()
  await nextTick()
  return w
}

describe('GHttpScreenshotHost 弹窗模式', () => {
  it('默认 xlarge 窗口而非全屏，支持最大化并在关闭重开后保持最大化状态', async () => {
    const w = await mountHost(true)
    const dialog = document.querySelector('.g-modal') as HTMLElement
    expect(dialog).toBeTruthy()
    expect(dialog.classList.contains('w-[88rem]')).toBe(true)
    expect(dialog.classList.contains('h-[85vh]')).toBe(true)
    expect(dialog.classList.contains('g-modal--fullscreen')).toBe(false)
    expect(document.querySelector('.g-screenshot-annotator--fill')).toBeTruthy()
    expect(document.querySelector('.g-screenshot-annotator__btn-text')).toBeNull()

    const maximizeBtn = document.querySelector('[data-testid="modal-maximize"]') as HTMLButtonElement
    expect(maximizeBtn).toBeTruthy()
    maximizeBtn.click()
    await nextTick()
    expect(dialog.classList.contains('g-modal--fullscreen')).toBe(true)

    await w.setProps({ modelValue: false })
    await nextTick()
    await w.setProps({ modelValue: true })
    await nextTick()
    expect((document.querySelector('.g-modal') as HTMLElement).classList.contains('g-modal--fullscreen')).toBe(true)
    w.unmount()
  })

  it('非最大化态暴露可拖拽页头与 resize 手柄', async () => {
    const w = await mountHost(true)
    expect(document.querySelector('.g-modal__header--draggable')).toBeTruthy()
    expect(document.querySelector('.g-modal__resize-handle')).toBeTruthy()
    w.unmount()
  })
})
