// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import GCodeEditor from '@/components/ui/form/GCodeEditor.vue'
import CodeEditorMinimap from '@/components/ui/form/codeEditor/CodeEditorMinimap.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountEditor(props: Record<string, unknown> = {}) {
  return mount(GCodeEditor, {
    props: { modelValue: 'A\nB\nC', ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('GCodeEditor line shortcuts', () => {
  it('moves current line up/down and deletes current line with default shortcuts', async () => {
    const w = mountEditor()
    const textarea = w.get('textarea')
    textarea.element.setSelectionRange(2, 2)
    await textarea.trigger('keydown', { key: 'ArrowUp', ctrlKey: true })
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['B\nA\nC'])

    const w2 = mountEditor()
    const ta2 = w2.get('textarea')
    ta2.element.setSelectionRange(2, 2)
    await ta2.trigger('keydown', { key: 'ArrowDown', ctrlKey: true })
    await nextTick()
    expect(w2.emitted('update:modelValue')?.[0]).toEqual(['A\nC\nB'])

    const w3 = mountEditor()
    const ta3 = w3.get('textarea')
    ta3.element.setSelectionRange(2, 2)
    await ta3.trigger('keydown', { key: 'd', ctrlKey: true })
    await nextTick()
    expect(w3.emitted('update:modelValue')?.[0]).toEqual(['A\nC'])
    w.unmount(); w2.unmount(); w3.unmount()
  })

  it('moves selected multiple lines and respects configured shortcuts and readonly', async () => {
    const w = mountEditor({ modelValue: 'A\nB\nC\nD' })
    const textarea = w.get('textarea')
    textarea.element.setSelectionRange(2, 6)
    await textarea.trigger('keydown', { key: 'ArrowDown', ctrlKey: true })
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['A\nD\nB\nC'])
    w.unmount()

    const w2 = mountEditor({ shortcuts: { moveLineUp: 'Alt+ArrowUp', deleteLine: 'Alt+d' } })
    const ta2 = w2.get('textarea')
    ta2.element.setSelectionRange(2, 2)
    await ta2.trigger('keydown', { key: 'ArrowUp', ctrlKey: true })
    expect(w2.emitted('update:modelValue')).toBeUndefined()
    await ta2.trigger('keydown', { key: 'ArrowUp', altKey: true })
    await nextTick()
    expect(w2.emitted('update:modelValue')?.[0]).toEqual(['B\nA\nC'])
    w2.unmount()

    const w3 = mountEditor({ readonly: true })
    const ta3 = w3.get('textarea')
    ta3.element.setSelectionRange(2, 2)
    await ta3.trigger('keydown', { key: 'd', ctrlKey: true })
    expect(w3.emitted('update:modelValue')).toBeUndefined()
    w3.unmount()
  })
})

describe('GCodeEditor minimap integration', () => {
  it('renders minimap with syntax blocks and scrolls editor through scroll-to', async () => {
    const w = mountEditor({ modelValue: 'const a = 1\nconst b = 2', language: 'js' })
    await nextTick()
    expect(w.find('.gce-minimap').exists()).toBe(true)
    expect(w.findAll('.gce-minimap__base').length).toBe(2)
    expect(w.findAll('.gce-minimap__tok--keyword').length).toBeGreaterThan(0)
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 1000 })
    Object.defineProperty(textarea, 'clientHeight', { configurable: true, value: 200 })
    w.findComponent(CodeEditorMinimap).vm.$emit('scroll-to', 120)
    await nextTick()
    await nextTick()
    expect(textarea.scrollTop).toBe(120)
    expect((w.find('.gce-hl__content').element as HTMLElement).style.transform).toBe('translate(0px, -120px)')
    w.unmount()

    const w2 = mountEditor({ showMinimap: false })
    expect(w2.find('.gce-minimap').exists()).toBe(false)
    w2.unmount()
  })
})

describe('GCodeEditor bookmark icon, color and hover tooltip', () => {
  it('applies global and per-bookmark icon/color configuration and shows note tooltip', async () => {
    const w = mountEditor({
      modelValue: 'A\nB\nC',
      bookmarkIcon: 'pin',
      bookmarkColor: '#ff5500',
      bookmarks: [{ line: 1, note: 'root note' }, { line: 2, icon: 'hash', color: 'rgb(1, 2, 3)' }]
    })
    await nextTick()
    const rows = w.findAll('.gce-gutter__row')
    expect(rows[0].attributes('style')).toContain('--gce-bookmark-color: #ff5500')
    expect(rows[1].attributes('style')).toContain('--gce-bookmark-color: rgb(1, 2, 3)')
    const markedButtons = w.findAll('.gce-gutter__action--active')
    expect(markedButtons[0].attributes('data-bookmark-icon')).toBe('pin')
    expect(markedButtons[1].attributes('data-bookmark-icon')).toBe('hash')
    await markedButtons[0].trigger('mouseenter')
    await nextTick()
    const tip = w.find('.gce-bookmark-tip')
    expect(tip.exists()).toBe(true)
    expect(tip.text()).toContain('root note')
    expect(tip.text()).toContain('点击编辑标记')
    await markedButtons[0].trigger('mouseleave')
    await nextTick()
    expect(w.find('.gce-bookmark-tip').exists()).toBe(false)
    await markedButtons[1].trigger('focus')
    await nextTick()
    expect(w.find('.gce-bookmark-tip').text()).toContain('点击添加注释')
    await markedButtons[1].trigger('blur')
    await nextTick()
    expect(w.find('.gce-bookmark-tip').exists()).toBe(false)
    const unmarkedButton = w.findAll('.gce-gutter__row')[2].findAll('.gce-gutter__action')[1]
    await unmarkedButton.trigger('mouseenter')
    expect(w.find('.gce-bookmark-tip').exists()).toBe(false)
    w.unmount()
  })

  it('edits bookmark icon and color through the note popover and keeps defaults omitted', async () => {
    const w = mountEditor({ modelValue: 'A\nB' })
    await w.findAll('.gce-gutter__row')[0].findAll('.gce-gutter__action')[1].trigger('click')
    await nextTick()
    expect(w.find('.gce-bookmark-note').exists()).toBe(true)
    const iconButton = w.find('[aria-label="标记图标 pin"]')
    await iconButton.trigger('click')
    const colorButton = w.find('[aria-label="标记颜色 amber"]')
    await colorButton.trigger('click')
    await w.find('.gce-bookmark-note__input').setValue('check me')
    await w.findAll('.gce-bookmark-note__btn').find(btn => btn.text() === '保存')!.trigger('click')
    await nextTick()
    const events = w.emitted('update:bookmarks') || []
    expect(events[events.length - 1]).toEqual([[{
      line: 1,
      note: 'check me',
      icon: 'pin',
      color: 'rgb(var(--c-amber-500, 245 158 11))'
    }]])
    expect(w.findAll('.gce-gutter__action--active')[0].attributes('data-bookmark-icon')).toBe('pin')
    expect(w.findAll('.gce-gutter__row')[0].attributes('style')).toContain('--gce-bookmark-color: rgb(var(--c-amber-500, 245 158 11))')
    w.unmount()

    const w2 = mountEditor({ modelValue: 'A\nB', bookmarks: [{ line: 1, note: 'old' }] })
    await w2.findAll('.gce-gutter__row')[0].findAll('.gce-gutter__action')[1].trigger('click')
    await nextTick()
    expect(w2.find('[aria-label="标记图标 flag"]').attributes('aria-pressed')).toBe('true')
    expect(w2.find('[aria-label="标记颜色 blue"]').attributes('aria-pressed')).toBe('true')
    await w2.find('.gce-bookmark-note__input').setValue('new')
    await w2.findAll('.gce-bookmark-note__btn').find(btn => btn.text() === '保存')!.trigger('click')
    await nextTick()
    const events2 = w2.emitted('update:bookmarks') || []
    expect(events2[events2.length - 1]).toEqual([[{ line: 1, note: 'new' }]])
    w2.unmount()
  })

  it('applies and removes background highlights from the context menu and follows edits', async () => {
    const w = mountEditor({ modelValue: 'hello world\nsecond line', language: 'js' })
    const ta = w.get('textarea')
    const textarea = ta.element as HTMLTextAreaElement
    textarea.setSelectionRange(0, 5)
    await ta.trigger('contextmenu', { clientX: 100, clientY: 80 })
    await nextTick()
    const openHighlightSubmenu = async () => {
      const menu = w.find('.gce-context-menu')
      const entry = menu.findAll('.gce-menu__item').find(btn => btn.text().includes('背景高亮'))!
      await entry.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
      await nextTick()
      return menu.find('.gce-menu--nested')
    }
    const submenu = await openHighlightSubmenu()
    const yellow = submenu.findAll('.gce-menu__item').find(btn => btn.text().trim() === '黄色')!
    await yellow.trigger('click')
    await nextTick()
    const events = w.emitted('update:highlights') || []
    expect(events[events.length - 1]).toEqual([[{ start: 0, end: 5, color: 'var(--gce-hl-yellow)' }]])
    expect(w.find('.gce-hl__hl').exists()).toBe(true)
    expect(w.find('.gce-hl__hl').text()).toBe('hello')

    textarea.value = 'Xhello world\nsecond line'
    textarea.setSelectionRange(1, 1)
    await ta.trigger('input')
    await nextTick()
    const events2 = w.emitted('update:highlights') || []
    expect(events2[events2.length - 1]).toEqual([[{ start: 1, end: 6, color: 'var(--gce-hl-yellow)' }]])
    expect(w.find('.gce-hl__hl').text()).toBe('hello')

    textarea.setSelectionRange(1, 3)
    await ta.trigger('contextmenu', { clientX: 100, clientY: 80 })
    await nextTick()
    const submenu2 = await openHighlightSubmenu()
    const removeBtn = submenu2.findAll('.gce-menu__item').find(btn => btn.text().trim() === '取消高亮')!
    await removeBtn.trigger('click')
    await nextTick()
    const events3 = w.emitted('update:highlights') || []
    expect(events3[events3.length - 1]).toEqual([[]])
    expect(w.find('.gce-hl__hl').exists()).toBe(false)
    w.unmount()
  })

  it('renders initial highlights and allows removing at caret without selection', async () => {
    const w = mountEditor({
      modelValue: 'foo bar\nbaz',
      highlights: [{ start: 0, end: 3, color: 'var(--gce-hl-green)' }, { start: 8, end: 11 }]
    })
    await nextTick()
    const spans = w.findAll('.gce-hl__hl')
    expect(spans.map(span => span.text())).toEqual(['foo', 'baz'])
    const ta = w.get('textarea')
    const textarea = ta.element as HTMLTextAreaElement
    textarea.setSelectionRange(1, 1)
    await ta.trigger('contextmenu', { clientX: 100, clientY: 80 })
    await nextTick()
    const menu = w.find('.gce-context-menu')
    const entry = menu.findAll('.gce-menu__item').find(btn => btn.text().includes('背景高亮'))!
    expect(entry.attributes('disabled')).toBeUndefined()
    await entry.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    const sub = menu.find('.gce-menu--nested')
    const yellow = sub.findAll('.gce-menu__item').find(btn => btn.text().trim() === '黄色')!
    expect(yellow.attributes('disabled')).toBeDefined()
    const removeBtn = sub.findAll('.gce-menu__item').find(btn => btn.text().trim() === '取消高亮')!
    expect(removeBtn.attributes('disabled')).toBeUndefined()
    await removeBtn.trigger('click')
    await nextTick()
    const events = w.emitted('update:highlights') || []
    expect(events[events.length - 1]).toEqual([[{ start: 8, end: 11 }]])
    expect(w.findAll('.gce-hl__hl').map(span => span.text())).toEqual(['baz'])
    w.unmount()
  })

  it('highlights HTTP messages in the editor component', async () => {
    const w = mountEditor({
      language: 'http',
      modelValue: 'POST /api HTTP/1.1\nHost: example.com\n\n{"ok": true}'
    })
    await nextTick()
    expect(w.find('.gce-hl__tok--property').exists()).toBe(true)
    expect(w.find('.gce-hl__tok--meta').exists()).toBe(true)
    expect(w.find('.gce-hl__tok--boolean').exists()).toBe(true)
    w.unmount()
  })
})
