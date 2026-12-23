// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import CodeEditorMinimap from '@/components/ui/form/codeEditor/CodeEditorMinimap.vue'
import CodeEditorGutter from '@/components/ui/form/codeEditor/CodeEditorGutter.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('CodeEditorMinimap', () => {
  it('renders blocks, viewport and supports click-to-jump plus relative dragging', async () => {
    const w = mount(CodeEditorMinimap, {
      props: {
        code: Array.from({ length: 100 }, (_, index) => `const value${index} = ${index} // ok`).join('\n'),
        language: 'js',
        scrollTop: 100,
        scrollHeight: 1000,
        clientHeight: 200
      },
      global: { plugins: [i18n] },
      attachTo: document.body
    })
    await nextTick()
    expect(w.findAll('.gce-minimap__base').length).toBe(100)
    expect(w.findAll('.gce-minimap__tok--keyword').length).toBeGreaterThan(0)
    expect(w.find('.gce-minimap').classes()).not.toContain('gce-minimap--static')
    expect(w.find('.gce-minimap__viewport').attributes('style')).toContain('top: 20px')
    expect(w.find('.gce-minimap__viewport').attributes('style')).toContain('height: 40px')
    const content = w.find('.gce-minimap__content').element as HTMLElement
    content.getBoundingClientRect = () => ({ top: 10, bottom: 110, left: 0, right: 62, width: 62, height: 100, x: 0, y: 10, toJSON: () => ({}) }) as DOMRect
    // 点击滑块外区域：居中跳转到点击位置（contentY 70 → viewportTop 50 → scrollTop 250）
    await w.find('.gce-minimap').trigger('pointerdown', { clientY: 80, button: 0 })
    expect(w.emitted('scroll-to')?.[0]).toEqual([250])
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 50 }))
    expect(w.emitted('scroll-to')?.[1]).toEqual([100])
    window.dispatchEvent(new PointerEvent('pointerup'))
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 100 }))
    expect(w.emitted('scroll-to')?.length).toBe(2)

    // 在滑块内按下保持抓取偏移，不瞬移；拖动才滚动
    await w.find('.gce-minimap').trigger('pointerdown', { clientY: 40, button: 0 })
    expect(w.emitted('scroll-to')?.length).toBe(2)
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 60 }))
    expect(w.emitted('scroll-to')?.[2]).toEqual([200])
    window.dispatchEvent(new PointerEvent('pointerup'))
    w.unmount()
  })

  it('hides the viewport slider and ignores interaction when content is not scrollable', async () => {
    const w = mount(CodeEditorMinimap, {
      props: {
        code: Array.from({ length: 12 }, (_, index) => `const value${index} = ${index}`).join('\n'),
        language: 'js',
        scrollTop: 0,
        scrollHeight: 280,
        clientHeight: 280
      },
      global: { plugins: [i18n] },
      attachTo: document.body
    })
    await nextTick()
    expect(w.find('.gce-minimap').classes()).toContain('gce-minimap--static')
    expect(w.find('.gce-minimap__viewport').exists()).toBe(false)
    const content = w.find('.gce-minimap__content').element as HTMLElement
    content.getBoundingClientRect = () => ({ top: 10, bottom: 110, left: 0, right: 62, width: 62, height: 100, x: 0, y: 10, toJSON: () => ({}) }) as DOMRect
    await w.find('.gce-minimap').trigger('pointerdown', { clientY: 90, button: 0 })
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 40 }))
    expect(w.emitted('scroll-to')).toBeUndefined()
    w.unmount()
  })

  it('uses singular line number count for empty code and excludes zero-length body blocks', () => {
    const w = mount(CodeEditorMinimap, {
      props: { code: '', language: 'text', scrollTop: 0, scrollHeight: 0, clientHeight: 0 },
      global: { plugins: [i18n] }
    })
    expect(w.findAll('.gce-minimap__base').length).toBe(0)
    expect(w.findAll('.gce-minimap__tok').length).toBe(0)
    expect(w.find('.gce-minimap__viewport').exists()).toBe(false)
    w.unmount()
  })
})

describe('CodeEditorGutter bookmark presets', () => {
  it('applies configured icon and color and emits hover events for marked lines', async () => {
    const w = mount(CodeEditorGutter, {
      props: {
        lineCount: 2,
        lineHeights: [20, 20],
        lineHeight: 20,
        activeLine: 1,
        scrollTop: 0,
        bookmarkIcon: 'pin',
        bookmarkColor: '#ff5500',
        bookmarks: [{ line: 1, note: 'root' }, { line: 2, icon: 'hash', color: 'rgb(1, 2, 3)', note: 'second' }]
      },
      global: { plugins: [i18n] }
    })
    const rows = w.findAll('.gce-gutter__row')
    expect(rows[0].attributes('style')).toContain('--gce-bookmark-color: #ff5500')
    expect(rows[1].attributes('style')).toContain('--gce-bookmark-color: rgb(1, 2, 3)')
    const buttons = w.findAll('.gce-gutter__action--active')
    expect(buttons[0].attributes('data-bookmark-icon')).toBe('pin')
    expect(buttons[1].attributes('data-bookmark-icon')).toBe('hash')
    await buttons[0].trigger('mouseenter')
    expect(w.emitted('bookmark-hover')?.length).toBe(1)
    await buttons[0].trigger('mouseleave')
    expect(w.emitted('bookmark-leave')?.length).toBe(1)
  })
})
