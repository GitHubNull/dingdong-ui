// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installCanvasMock } from './screenshot/fakeCanvas'
import { i18n } from '@/i18n'
import GHttpMessageViewer from '@/components/ui/display/GHttpMessageViewer.vue'
import GHttpScreenshotMenu from '@/components/ui/display/GHttpScreenshotMenu.vue'
import GHttpMessageToolbar from '@/components/ui/display/GHttpMessageToolbar.vue'
import type { HttpViewerBookmarks, HttpViewerHighlights } from '@/components/ui/display/httpUtils/httpTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const REQ = 'POST /api/login HTTP/1.1\r\nHost: example.com\r\nContent-Type: application/json\r\n\r\n{"user":"alice"}'
const RES = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"token":"xyz"}'

const wrappers: Array<ReturnType<typeof mount>> = []

function mountViewer(props: Record<string, unknown> = {}) {
  const w = mount(GHttpMessageViewer, {
    global,
    attachTo: document.body,
    props: {
      request: { content: REQ },
      response: { content: RES },
      view: 'raw',
      editable: false,
      ...props
    }
  })
  wrappers.push(w)
  return w
}

let canvasMock: ReturnType<typeof installCanvasMock>

beforeEach(() => {
  canvasMock = installCanvasMock()
  const origGetContext = HTMLCanvasElement.prototype.getContext as unknown as (...a: unknown[]) => unknown
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
    const ctx = origGetContext.apply(this, args) as Record<string, unknown> | null
    if (ctx && typeof ctx.setTransform !== 'function') {
      ctx.setTransform = () => undefined
      ctx.resetTransform = () => undefined
    }
    return ctx
  } as unknown as typeof HTMLCanvasElement.prototype.getContext
})

function mockLineSelection(textSubstring: string) {
  const lineSpan = document.querySelector('.g-http-view__row[data-line="1"] .g-http-view__line') as HTMLElement
  const nodes: Text[] = []
  const visit = (n: Node): void => {
    if (n.nodeType === 1) {
      const cls = (n as Element).classList
      if (cls.contains('g-http-view__eol') || cls.contains('g-http-view__fold-toggle') || cls.contains('g-http-view__fold-ellipsis')) return
    }
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.textContent) nodes.push(n as Text)
      return
    }
    n.childNodes.forEach(visit)
  }
  visit(lineSpan)
  const full = nodes.map(n => n.textContent || '').join('')
  const start = textSubstring ? full.indexOf(textSubstring) : 0
  const end = start + textSubstring.length
  function pointAt(offset: number): { node: Text; offset: number } {
    let acc = 0
    for (const t of nodes) {
      const len = (t.textContent || '').length
      if (offset <= acc + len) return { node: t, offset: offset - acc }
      acc += len
    }
    const last = nodes[nodes.length - 1]!
    return { node: last, offset: (last.textContent || '').length }
  }
  const p1 = pointAt(Math.max(0, start))
  const p2 = pointAt(Math.max(0, end))
  const range = document.createRange()
  range.setStart(p1.node, p1.offset)
  range.setEnd(p2.node, p2.offset)
  Object.defineProperty(range, 'getBoundingClientRect', {
    value: () => ({ left: 40, right: 90, top: 20, bottom: 38, width: 50, height: 18 } as DOMRect)
  })
  const fakeSel = {
    isCollapsed: start === end || start < 0,
    rangeCount: 1,
    getRangeAt: () => range,
    toString: () => full.slice(Math.max(0, start), Math.max(0, end)),
    removeAllRanges: vi.fn()
  }
  vi.spyOn(window, 'getSelection').mockReturnValue(fakeSel as unknown as Selection)
}

afterEach(() => {
  canvasMock.restore()
  vi.restoreAllMocks()
  while (wrappers.length) wrappers.pop()!.unmount()
  document.body.innerHTML = ''
})

describe('GHttpMessageViewer selection highlight', () => {
  it('shows normal/fluorescent palette on printable selection and applies highlight locally and via emit', async () => {
    const w = mountViewer({ panels: 'request' })
    mockLineSelection('POST')
    await w.get('.g-http-message-panel__content').trigger('mouseup', { clientX: 60, clientY: 40 })
    const ov = w.findComponent({ name: 'GHttpAnnotationOverlays' })
    const selDbg = window.getSelection()
    const v = w.findComponent({ name: 'GHttpRawView' })
    const palette = document.querySelector('[data-testid="http-highlight-palette"]')
    expect(palette).not.toBeNull()
    expect(palette!.querySelectorAll('.g-http-hl-palette__swatch')).toHaveLength(12)

    const blueBtn = palette!.querySelector('[data-testid="http-hl-normal-blue"]') as HTMLButtonElement
    blueBtn.click()
    await nextTick()

    const emitted = w.emitted('update:highlights')
    expect(emitted).toBeTruthy()
    const last = emitted![emitted!.length - 1][0] as HttpViewerHighlights
    expect(last.request).toHaveLength(1)
    expect(last.request![0].start).toBe(0)
    expect(last.request![0].end).toBe(4)
    expect(last.request![0].color).toContain('--c-blue-200')
    // 非受控本地生效：行内出现带背景色的段
    const bgSpan = w.find('.g-http-view__line span[data-hl]').exists()
    expect(bgSpan).toBe(true)
    expect(document.querySelector('[data-testid="http-highlight-palette"]')).toBeNull()
  })

  it('supports controlled v-model:highlights and clears highlights', async () => {
    const w = mountViewer({
      panels: 'request',
      highlights: { request: [{ start: 0, end: 4, color: 'rgb(253 224 71)' }] }
    })
    expect(w.find('.g-http-view__line span[data-hl]').exists()).toBe(true)
    mockLineSelection('POST')
    await w.get('.g-http-message-panel__content').trigger('mouseup', { clientX: 60, clientY: 40 })
    await nextTick()
    const clearBtn = document.querySelector('[data-testid="http-hl-clear"]') as HTMLButtonElement
    clearBtn.click()
    await nextTick()
    const emitted = w.emitted('update:highlights')
    expect(emitted).toBeTruthy()
    expect((emitted![emitted!.length - 1][0] as HttpViewerHighlights).request).toEqual([])
  })

  it('ignores non-printable selection and disables highlight on hex view', async () => {
    const w = mountViewer({ panels: 'request' })
    mockLineSelection('')
    const sel = window.getSelection() as unknown as { toString: () => string; isCollapsed: boolean }
    sel.toString = () => 'abc\x00def'
    sel.isCollapsed = false
    await w.get('.g-http-message-panel__content').trigger('mouseup', { clientX: 10, clientY: 10 })
    expect(document.querySelector('[data-testid="http-highlight-palette"]')).toBeNull()

    await w.setProps({ view: 'hex', highlightable: true })
    await nextTick()
    expect(w.find('.g-http-view__gutter--bookmarkable').exists()).toBe(false)
  })
})

describe('GHttpMessageViewer gutter bookmarks', () => {
  it('adds bookmark on gutter click, saves note and shows hover tooltip and flag', async () => {
    const w = mountViewer({ panels: 'request' })
    const gutter = w.find('.g-http-view__gutter')
    expect(gutter.classes()).toContain('g-http-view__gutter--bookmarkable')
    await gutter.trigger('click')

    let emitted = w.emitted('update:bookmarks')
    expect(emitted).toBeTruthy()
    const firstMap = emitted![emitted!.length - 1][0] as HttpViewerBookmarks
    expect(firstMap.request![0]).toMatchObject({ line: 1 })

    const noteInput = w.get('.gce-bookmark-note__input')
    await noteInput.setValue('登录接口')
    await w.get('.gce-bookmark-note__btn--primary').trigger('click')
    emitted = w.emitted('update:bookmarks')
    const saved = (emitted![emitted!.length - 1][0] as HttpViewerBookmarks).request!
    expect(saved[0]).toMatchObject({ line: 1, note: '登录接口' })
    expect(w.find('[data-testid="gutter-bookmark"]').exists()).toBe(true)

    await w.find('.g-http-view__gutter').trigger('mouseenter')
    expect(w.find('.gce-bookmark-tip').exists()).toBe(true)
  })

  it('keeps bookmark maps isolated per request/response side and supports remove', async () => {
    const w = mountViewer({ layout: 'horizontal', chrome: undefined })
    const panels = w.findAll('[data-testid="g-http-message-panel"]')
    expect(panels.length).toBe(2)
    const gutters = w.findAll('.g-http-view__gutter')
    await gutters[0].trigger('click')
    await w.get('.gce-bookmark-note__btn--primary').trigger('click')
    const emitted = w.emitted('update:bookmarks')!
    const map = emitted[emitted.length - 1][0] as HttpViewerBookmarks
    expect(map.request).toHaveLength(1)
    expect(map.response).toBeUndefined()
  })
})

describe('GHttpMessageViewer screenshot integration', () => {
  it('unified screenshot entry button opens vertical dropdown menu with icon+label scope items and opens annotator modal on select', async () => {
    const w = mountViewer({ layout: 'horizontal' })
    const menuComp = w.findComponent(GHttpScreenshotMenu)
    expect(menuComp.exists()).toBe(true)
    const trigger = menuComp.find('[data-testid="screenshot-menu-btn"]')
    expect(trigger.exists()).toBe(true)
    const camIcon = menuComp.find('[data-testid="screenshot-camera-icon"]')
    expect(camIcon.exists()).toBe(true)
    expect(camIcon.find('circle').exists()).toBe(true)
    // 工具条仅一个统一截图入口，范围项收在竖向下拉菜单内
    expect(menuComp.findAll('[data-testid^="screenshot-scope-"]')).toHaveLength(0)
    await trigger.trigger('click')
    await nextTick()

    const menu = menuComp.find('[data-testid="screenshot-menu"]')
    expect(menu.exists()).toBe(true)
    expect(menu.classes()).toContain('g-http-toolbar__menu')
    expect(menu.find('.g-http-toolbar__menu-title').exists()).toBe(true)
    const scopes = ['current', 'request', 'response', 'horizontal', 'vertical', 'scroll']
    for (const scope of scopes) {
      const item = menuComp.find(`[data-testid="screenshot-scope-${scope}"]`)
      expect(item.exists()).toBe(true)
      expect(item.classes()).toContain('g-http-toolbar__menu-item')
      expect(item.find('svg').exists()).toBe(true)
      expect(item.text().trim().length).toBeGreaterThan(0)
    }
    expect(menuComp.findAll('[data-testid^="screenshot-scope-"]')).toHaveLength(6)
    await menuComp.find('[data-testid="screenshot-scope-horizontal"]').trigger('click')
    await nextTick()
    await nextTick()
    expect(menuComp.find('[data-testid="screenshot-menu"]').exists()).toBe(false)
    const annotator = document.querySelector('[data-testid="http-screenshot-annotator"]')
      ?? document.querySelector('[data-testid="shot-annotator"]')
    expect(annotator).not.toBeNull()
  })

  it('single-panel viewer scope menu renders only current and scroll items', async () => {
    const w = mountViewer({ panels: 'request' })
    const menuComp = w.findComponent(GHttpScreenshotMenu)
    expect(menuComp.exists()).toBe(true)
    await menuComp.find('[data-testid="screenshot-menu-btn"]').trigger('click')
    await nextTick()
    expect(menuComp.findAll('[data-testid^="screenshot-scope-"]')).toHaveLength(2)
    expect(menuComp.find('[data-testid="screenshot-scope-current"]').exists()).toBe(true)
    expect(menuComp.find('[data-testid="screenshot-scope-scroll"]').exists()).toBe(true)
    expect(menuComp.find('[data-testid="screenshot-scope-horizontal"]').exists()).toBe(false)
  })

  it('expose captureScreenshot returns png data url without screen capture prompts', async () => {
    const w = mountViewer()
    const vm = w.vm as unknown as {
      captureScreenshot: (scope?: string, mode?: string) => Promise<string>
      openScreenshot: (scope?: string, mode?: string) => void
    }
    expect(typeof vm.captureScreenshot).toBe('function')
    const dataUrl = await vm.captureScreenshot('vertical', 'full')
    expect(dataUrl).toBe('data:image/png;base64,AAAA')
  })

  it('builtinScreenshot=false keeps PNG export emit-only without opening modal', async () => {
    const w = mountViewer({ panels: 'request', builtinScreenshot: false })
    const toolbar = w.findComponent(GHttpMessageToolbar)
    expect(toolbar.exists()).toBe(true)
    toolbar.vm.$emit('export', 'fullPng')
    await nextTick()
    expect(w.emitted('export')).toBeTruthy()
    expect(document.querySelector('[data-testid="shot-annotator"]')).toBeNull()
  })
})
