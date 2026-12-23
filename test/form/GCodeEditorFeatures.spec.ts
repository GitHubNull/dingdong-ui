// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import GCodeEditor from '@/components/ui/form/GCodeEditor.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountEditor(props: Record<string, unknown> = {}) {
  return mount(GCodeEditor, {
    props: { modelValue: 'const x = 1\nconst y = 2', ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('GCodeEditor smoke', () => {
  it('renders toolbar, gutter and highlight overlay', async () => {
    const w = mountEditor({ language: 'js' })
    await nextTick()
    expect(w.find('.gce-toolbar').exists()).toBe(true)
    expect(w.findAll('.gce-gutter__row').length).toBe(2)
    expect(w.find('.gce-hl__tok--keyword').exists()).toBe(true)
    const rootStyle = (w.element as HTMLElement).getAttribute('style') || ''
    expect(rootStyle).toContain('--gce-gutter-width: 26px')
    w.unmount()
  })
})

describe('GCodeEditor overlay sync', () => {
  it('re-highlights when language changes and syncs scroll offsets', async () => {
    const w = mountEditor({ language: 'js' })
    await nextTick()
    expect(w.find('.gce-hl__tok--keyword').exists()).toBe(true)
    await w.setProps({ language: 'json' })
    await nextTick()
    expect(w.find('.gce-hl__tok--keyword').exists()).toBe(false)
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.scrollTop = 40
    textarea.scrollLeft = 20
    await w.get('textarea').trigger('scroll')
    expect((w.find('.gce-hl__content').element as HTMLElement).style.transform).toBe('translate(-20px, -40px)')
    expect((w.find('.gce-gutter__inner').element as HTMLElement).style.transform).toBe('translateY(-40px)')
    w.unmount()
  })
})

describe('GCodeEditor toolbar & display settings', () => {
  it('toggles soft wrap, invisible characters and shows ruler', async () => {
    const w = mountEditor({ rulerColumn: 72 })
    await nextTick()
    expect(w.find('.g-code-editor__ruler').attributes('data-ruler-column')).toBe('72')
    await w.find('button[aria-label="软换行"]').trigger('click')
    expect(w.emitted('update:softWrap')?.[0]).toEqual([true])
    const textarea = w.get('textarea')
    expect(textarea.classes()).toContain('g-code-editor__textarea--wrap')
    expect(textarea.attributes('wrap')).toBe('soft')

    await w.find('button[aria-label="显示不可打印字符"]').trigger('click')
    expect(w.emitted('update:showInvisible')?.[0]).toEqual([true])
    expect(w.findAll('.gce-hl__invisible').length).toBeGreaterThan(0)
    expect(w.findAll('.gce-hl__eol').length).toBe(1)
    w.unmount()
  })

  it('opens display settings and emits font / line height / tab / ruler changes', async () => {
    const w = mountEditor()
    await w.find('button[aria-label="显示设置"]').trigger('click')
    await nextTick()
    const panel = w.find('.gce-toolbar__settings')
    expect(panel.exists()).toBe(true)
    const numberInputs = panel.findAll('input[type="number"]')
    ;(numberInputs[0].element as HTMLInputElement).value = '18'
    await numberInputs[0].trigger('change')
    expect(w.emitted('update:fontSize')?.[0]).toEqual([18])
    expect(w.emitted('update:lineHeight')?.[0]).toEqual([26])
    ;(numberInputs[1].element as HTMLInputElement).value = '28'
    await numberInputs[1].trigger('change')
    expect(w.emitted('update:lineHeight')?.[1]).toEqual([28])
    ;(numberInputs[2].element as HTMLInputElement).value = '4'
    await numberInputs[2].trigger('change')
    expect(w.emitted('update:tabSize')?.[0]).toEqual([4])
    ;(numberInputs[3].element as HTMLInputElement).value = '80'
    await numberInputs[3].trigger('change')
    expect(w.emitted('update:rulerColumn')?.[0]).toEqual([80])
    const select = panel.find('select')
    ;(select.element as HTMLSelectElement).value = 'Monaco, Consolas, monospace'
    await select.trigger('change')
    expect(w.emitted('update:fontFamily')?.[0]).toEqual(['Monaco, Consolas, monospace'])
    w.unmount()
  })

  it('zooms with Ctrl+Shift +/- and Ctrl+wheel and scales line height', async () => {
    const w = mountEditor()
    const textarea = w.get('textarea')
    await textarea.trigger('keydown', { key: '+', ctrlKey: true, shiftKey: true })
    expect(w.emitted('update:fontSize')?.[0]).toEqual([15])
    const style = (w.element as HTMLElement).getAttribute('style') || ''
    expect(style).toContain('--gce-font-size: 15px')
    expect(style).toContain('--gce-line-height: 21px')
    await w.find('.g-code-editor__body').trigger('wheel', { deltaY: -10, ctrlKey: true })
    expect(w.emitted('update:fontSize')?.[1]).toEqual([16])
    await textarea.trigger('keydown', { key: '-', ctrlKey: true, shiftKey: true })
    expect(w.emitted('update:fontSize')?.[2]).toEqual([15])
    w.unmount()
  })

  it('clamps externally written line-height to 8~120 like toolbar adjustments', async () => {
    const w = mountEditor({ lineHeight: 300 })
    await nextTick()
    let style = (w.element as HTMLElement).getAttribute('style') || ''
    expect(style).toContain('--gce-line-height: 120px')
    await w.setProps({ lineHeight: 3 })
    await nextTick()
    style = (w.element as HTMLElement).getAttribute('style') || ''
    expect(style).toContain('--gce-line-height: 8px')
    w.unmount()
  })

  it('supports undo/redo buttons and configurable shortcuts', async () => {
    const w = mountEditor({ shortcuts: { undo: 'Alt+Backspace', redo: 'Alt+Shift+Backspace' } })
    const textarea = w.get('textarea')
    textarea.element.value = 'changed'
    textarea.element.setSelectionRange(7, 7)
    await textarea.trigger('input')
    await nextTick()
    const undoBtn = w.find('button[aria-label="撤销"]')
    expect(undoBtn.attributes('disabled')).toBeUndefined()
    const lastValue = () => {
      const list = w.emitted('update:modelValue') || []
      return list[list.length - 1]
    }
    await undoBtn.trigger('click')
    expect(lastValue()).toEqual(['const x = 1\nconst y = 2'])
    await w.find('button[aria-label="重做"]').trigger('click')
    expect(lastValue()).toEqual(['changed'])
    await textarea.trigger('keydown', { key: 'Backspace', altKey: true })
    expect(lastValue()).toEqual(['const x = 1\nconst y = 2'])
    await textarea.trigger('keydown', { key: 'Backspace', altKey: true, shiftKey: true })
    expect(lastValue()).toEqual(['changed'])
    w.unmount()
  })

  it('hides undo/redo buttons when showUndoRedo is false', () => {
    const w = mountEditor({ showUndoRedo: false })
    expect(w.find('button[aria-label="撤销"]').exists()).toBe(false)
    w.unmount()
  })
})

describe('GCodeEditor clipboard & IO', () => {
  function mockClipboard() {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const readText = vi.fn().mockResolvedValue('PASTED')
    Object.defineProperty(navigator, 'clipboard', { value: { writeText, readText }, configurable: true })
    return { writeText, readText }
  }

  it('copies all, pastes clipboard and emits copy', async () => {
    const clip = mockClipboard()
    const w = mountEditor()
    await w.find('button[aria-label="复制全部"]').trigger('click')
    await Promise.resolve()
    expect(clip.writeText).toHaveBeenCalledWith('const x = 1\nconst y = 2')
    expect(w.emitted('copy')?.[0]).toEqual(['const x = 1\nconst y = 2'])
    const textarea = w.get('textarea')
    textarea.element.setSelectionRange(0, 5)
    await w.find('button[aria-label="粘贴"]').trigger('click')
    await Promise.resolve()
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['PASTED x = 1\nconst y = 2'])
    w.unmount()
  })

  it('imports file content and emits import payload', async () => {
    const w = mountEditor()
    const input = w.find('input[type="file"]')
    const file = new File(['imported code'], 'demo.json', { type: 'application/json' })
    if (typeof file.text !== 'function') Object.defineProperty(file, 'text', { value: () => Promise.resolve('imported code') })
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
    await input.trigger('change')
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()
    expect(w.emitted('import')?.[0]).toEqual([{ name: 'demo.json', content: 'imported code' }])
    const list = w.emitted('update:modelValue') || []
    expect(list[list.length - 1]).toEqual(['imported code'])
    w.unmount()
  })

  it('exports code with language extension and emits export payload', async () => {
    const w = mountEditor({ language: 'json', exportFileName: 'config' })
    const originalCreate = URL.createObjectURL
    URL.createObjectURL = vi.fn(() => 'blob:mock')
    URL.revokeObjectURL = vi.fn()
    try {
      await w.find('button[aria-label="导出代码"]').trigger('click')
    } finally {
      URL.createObjectURL = originalCreate
    }
    expect(w.emitted('export')?.[0]).toEqual([{ name: 'config.json', content: 'const x = 1\nconst y = 2' }])
    w.unmount()
  })
})

describe('GCodeEditor gutter copy & bookmarks', () => {
  it('copies a line from gutter action', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText, readText: vi.fn() }, configurable: true })
    const w = mountEditor()
    const rows = w.findAll('.gce-gutter__row')
    await rows[1].findAll('.gce-gutter__action')[0].trigger('click')
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('const y = 2')
    expect(w.emitted('copy')?.[0]).toEqual(['const y = 2'])
    w.unmount()
  })

  it('creates bookmark with note and removes it', async () => {
    const w = mountEditor()
    const row = w.findAll('.gce-gutter__row')[0]
    await row.findAll('.gce-gutter__action')[1].trigger('click')
    await nextTick()
    expect(w.emitted('update:bookmarks')?.[0]).toEqual([[{ line: 1 }]])
    expect(w.find('.gce-bookmark-note').exists()).toBe(true)
    const input = w.find('.gce-bookmark-note__input')
    await input.setValue('first line note')
    await w.findAll('.gce-bookmark-note__btn').find(btn => btn.text() === '保存')!.trigger('click')
    expect(w.emitted('update:bookmarks')?.[1]).toEqual([[{ line: 1, note: 'first line note' }]])
    expect(w.find('.gce-bookmark-note').exists()).toBe(false)
    expect(w.findAll('.gce-gutter__row')[0].classes()).toContain('gce-gutter__row--marked')

    await w.findAll('.gce-gutter__row')[0].findAll('.gce-gutter__action')[1].trigger('click')
    await nextTick()
    expect((w.find('.gce-bookmark-note__input').element as HTMLInputElement).value).toBe('first line note')
    await w.findAll('.gce-bookmark-note__btn').find(btn => btn.text() === '删除标记')!.trigger('click')
    const bookmarkEvents = w.emitted('update:bookmarks') || []
    expect(bookmarkEvents[bookmarkEvents.length - 1]).toEqual([[]])
    expect(w.findAll('.gce-gutter__row')[0].classes()).not.toContain('gce-gutter__row--marked')
    w.unmount()
  })
})

describe('GCodeEditor search & replace', () => {
  async function openSearch(w: ReturnType<typeof mountEditor>, focus: 'search' | 'replace' = 'search') {
    const textarea = w.get('textarea')
    await textarea.trigger('keydown', { key: focus === 'replace' ? 'h' : 'f', ctrlKey: true })
    await nextTick()
    await nextTick()
    return w.find('.gce-search')
  }

  it('opens bottom panel with Ctrl+F/H, finds matches with options and navigates', async () => {
    const w = mountEditor({ modelValue: 'foo bar Foo food\nfoo', language: 'js' })
    const panel = await openSearch(w)
    expect(panel.exists()).toBe(true)
    const searchInput = panel.find('.gce-search__input')
    await searchInput.setValue('foo')
    await nextTick()
    const status = () => w.find('.gce-search__status').text()
    expect(status()).toBe('1/4')
    expect(w.emitted('line-change')).toBeUndefined()
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([0, 3])

    await searchInput.trigger('keydown', { key: 'Enter' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([8, 11])
    expect(status()).toBe('2/4')
    await searchInput.trigger('keydown', { key: 'ArrowDown' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([12, 15])
    await searchInput.trigger('keydown', { key: 'ArrowUp' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([8, 11])

    await panel.find('button[aria-label="区分大小写"]').trigger('click')
    await nextTick()
    expect(status()).toBe('1/3')
    await panel.find('button[aria-label="全词匹配"]').trigger('click')
    await nextTick()
    expect(status()).toBe('1/2')
    await panel.find('button[aria-label="正则表达式"]').trigger('click')
    await searchInput.setValue('f.o')
    await nextTick()
    expect(status()).toBe('1/2')

    await searchInput.setValue('[')
    await nextTick()
    expect(status()).toBe('正则表达式无效')
    expect(panel.find('button[aria-label="下一个匹配"]').attributes('disabled')).toBeDefined()

    await searchInput.setValue('zzz')
    await nextTick()
    expect(status()).toBe('无结果')

    expect(w.findAll('.gce-hl__mark').length).toBe(0)
    await searchInput.setValue('foo')
    await nextTick()
    expect(w.findAll('.gce-hl__mark').length).toBeGreaterThan(0)
    await searchInput.trigger('keydown', { key: 'Escape' })
    expect(w.find('.gce-search').exists()).toBe(false)
    await nextTick()
    expect(w.findAll('.gce-hl__mark').length).toBe(0)
    w.unmount()
  })

  it('navigates with horizontal arrows when configured', async () => {
    const w = mountEditor({ modelValue: 'foo foo', searchNavigation: 'horizontal' })
    const panel = await openSearch(w)
    const searchInput = panel.find('.gce-search__input')
    await searchInput.setValue('foo')
    await nextTick()
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([0, 3])
    await searchInput.trigger('keydown', { key: 'ArrowRight' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([4, 7])
    await searchInput.trigger('keydown', { key: 'ArrowLeft' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([0, 3])
    await searchInput.trigger('keydown', { key: 'ArrowDown' })
    expect([textarea.selectionStart, textarea.selectionEnd]).toEqual([0, 3])
    w.unmount()
  })

  it('replaces current match, all matches, regex captures and whole words', async () => {
    const w = mountEditor({ modelValue: 'foo bar Foo\nfoo' })
    const panel = await openSearch(w)
    const searchInput = panel.find('.gce-search__input')
    const replaceInput = panel.find('.gce-search__input-wrap--replace input')
    await searchInput.setValue('foo')
    await replaceInput.setValue('X')
    await nextTick()
    const replaceButtons = panel.findAll('.gce-search__btn')
    await replaceButtons[0].trigger('click')
    await nextTick()
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['X bar Foo\nfoo'])
    expect(w.find('.gce-search__status').text()).toBe('1/2')
    await replaceButtons[1].trigger('click')
    await nextTick()
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['X bar X\nX'])
    expect(w.find('.gce-search__status').text()).toBe('无结果')
    w.unmount()

    const w2 = mountEditor({ modelValue: 'a@b c@d' })
    const p2 = await openSearch(w2)
    await p2.find('button[aria-label="正则表达式"]').trigger('click')
    await p2.find('.gce-search__input').setValue('(\\w+)@(\\w+)')
    await p2.find('.gce-search__input-wrap--replace input').setValue('$2:$1')
    await nextTick()
    await p2.findAll('.gce-search__btn')[1].trigger('click')
    await nextTick()
    expect(w2.emitted('update:modelValue')?.[0]).toEqual(['b:a d:c'])
    w2.unmount()

    const w3 = mountEditor({ modelValue: 'cat category cat' })
    const p3 = await openSearch(w3)
    await p3.find('button[aria-label="全词匹配"]').trigger('click')
    await p3.find('.gce-search__input').setValue('cat')
    await p3.find('.gce-search__input-wrap--replace input').setValue('dog')
    await nextTick()
    await p3.findAll('.gce-search__btn')[1].trigger('click')
    await nextTick()
    expect(w3.emitted('update:modelValue')?.[0]).toEqual(['dog category dog'])
    w3.unmount()
  })

  it('supports replace within selection and reports missing selection', async () => {
    const w = mountEditor({ modelValue: 'foo foo foo' })
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.setSelectionRange(0, 7)
    const panel = await openSearch(w)
    await panel.find('button[aria-label="选区内"]').trigger('click')
    const searchInput = panel.find('.gce-search__input')
    await searchInput.setValue('foo')
    await panel.find('.gce-search__input-wrap--replace input').setValue('X')
    await nextTick()
    expect(w.find('.gce-search__status').text()).toBe('1/2')
    await panel.findAll('.gce-search__btn')[1].trigger('click')
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['X X foo'])
    w.unmount()

    const w2 = mountEditor({ modelValue: 'foo foo' })
    const p2 = await openSearch(w2)
    await p2.find('button[aria-label="选区内"]').trigger('click')
    await p2.find('.gce-search__input').setValue('foo')
    await nextTick()
    expect(p2.find('.gce-search__status').text()).toBe('请先在编辑器中选择范围')
    expect(p2.findAll('.gce-search__btn')[0].attributes('disabled')).toBeDefined()
    w2.unmount()
  })

  it('collapses/expands panel and supports pin plus auto-hide hover reveal', async () => {
    const w = mountEditor({ modelValue: 'foo bar foo', searchAutoHide: true })
    const panel = await openSearch(w)
    expect(panel.find('.gce-search__input-wrap--replace').exists()).toBe(true)
    await panel.find('button[aria-label="收起"]').trigger('click')
    await nextTick()
    expect(w.find('.gce-search__input-wrap--replace').exists()).toBe(false)
    await w.find('button[aria-label="展开"]').trigger('click')
    await nextTick()
    expect(w.find('.gce-search__input-wrap--replace').exists()).toBe(true)

    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.focus()
    await nextTick()
    expect(w.find('.gce-search__trigger').exists()).toBe(true)
    expect(w.find('.gce-search__body').classes()).toContain('gce-search__body--hidden')
    await w.find('.gce-search__trigger').trigger('mouseenter')
    await nextTick()
    expect(w.find('.gce-search__trigger').exists()).toBe(false)
    expect(w.find('.gce-search__body').classes()).not.toContain('gce-search__body--hidden')
    await w.find('.gce-search__body').trigger('mouseleave')
    await nextTick()
    expect(w.find('.gce-search__trigger').exists()).toBe(true)

    await w.find('.gce-search__trigger').trigger('mouseenter')
    await nextTick()
    await w.find('button[aria-label="固定"]').trigger('click')
    await nextTick()
    expect(w.find('button[aria-label="取消固定"]').exists()).toBe(true)
    await w.find('.gce-search__body').trigger('mouseleave')
    await nextTick()
    expect(w.find('.gce-search__trigger').exists()).toBe(false)
    expect(w.find('.gce-search__body').classes()).not.toContain('gce-search__body--hidden')
    w.unmount()
  })
})
