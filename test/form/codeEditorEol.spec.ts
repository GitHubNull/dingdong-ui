// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import GCodeEditor from '@/components/ui/form/GCodeEditor.vue'
import { i18n } from '@/i18n'
import { applyTaViewEdit, crPositions, taToViewOffset, toTaText, viewToTaOffset } from '@/components/ui/form/codeEditor/eolCoords'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const CRLF_TEXT = 'GET /a HTTP/1.1\r\nHost: example.com\r\nSec-Fetch-Storage-Access: none\r\nX-Demo-Plugin: demo\r\n\r\nbody'
const TA_TEXT = toTaText(CRLF_TEXT)

function mountEditor(props: Record<string, unknown> = {}) {
  return mount(GCodeEditor, {
    props: { modelValue: CRLF_TEXT, language: 'http', ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('eolCoords offset mapping', () => {
  it('collects only CR of CRLF pairs and normalizes like textarea.value', () => {
    expect(crPositions('a\r\nb\rc\r\nd')).toEqual([1, 6])
    expect(toTaText('a\r\nb\rc\r\nd')).toBe('a\nb\nc\nd')
    expect(toTaText('plain')).toBe('plain')
  })

  it('maps TA offsets to view offsets and back on boundaries', () => {
    const text = 'ab\r\ncd\r\nef'
    const crs = crPositions(text)
    const ta = toTaText(text)
    expect(ta).toBe('ab\ncd\nef')
    // view: a0 b1 \r2 \n3 c4 d5 \r6 \n7 e8 f9；TA: a0 b1 \n2 c3 d4 \n5 e6 f7
    const expected: Array<[number, number]> = [[0, 0], [1, 1], [2, 2], [3, 4], [4, 5], [5, 6], [6, 8], [7, 9], [8, 10]]
    for (const [taOffset, viewOffset] of expected) {
      expect(taToViewOffset(crs, taOffset)).toBe(viewOffset)
      expect(viewToTaOffset(crs, viewOffset)).toBe(taOffset)
    }
    // 落在 \r 上的视图偏移归一到其 TA 位置
    expect(viewToTaOffset(crs, 3)).toBe(2)
    expect(viewToTaOffset(crs, 4)).toBe(3)
  })

  it('keeps every source line start aligned for the reported HTTP case', () => {
    const crs = crPositions(CRLF_TEXT)
    const lines = CRLF_TEXT.split('\r\n')
    let sourceOffset = 0
    for (const line of lines) {
      const taOffset = TA_TEXT.indexOf(line, viewToTaOffset(crs, sourceOffset))
      expect(taToViewOffset(crs, taOffset)).toBe(sourceOffset)
      sourceOffset += line.length + 2
    }
  })
})

describe('applyTaViewEdit', () => {
  it('preserves existing CRLF when appending text', () => {
    const r = applyTaViewEdit(CRLF_TEXT, `${TA_TEXT}x`, TA_TEXT.length + 1, TA_TEXT.length + 1)
    expect(r.nextView).toBe(`${CRLF_TEXT}x`)
    expect(r.viewSelStart).toBe(CRLF_TEXT.length + 1)
  })

  it('preserves existing CRLF when inserting a new line in the middle', () => {
    const anchor = TA_TEXT.indexOf('X-Demo-Plugin')
    const nextTa = `${TA_TEXT.slice(0, anchor)}\n${TA_TEXT.slice(anchor)}`
    const r = applyTaViewEdit(CRLF_TEXT, nextTa, anchor + 1, anchor + 1)
    const sourceAnchor = CRLF_TEXT.indexOf('X-Demo-Plugin')
    expect(r.nextView).toBe(`${CRLF_TEXT.slice(0, sourceAnchor)}\n${CRLF_TEXT.slice(sourceAnchor)}`)
    expect(r.nextView.split('\r\n').length).toBe(CRLF_TEXT.split('\r\n').length)
    expect(r.viewSelStart).toBe(sourceAnchor + 1)
  })

  it('deletes a range spanning a CRLF boundary without corrupting the rest', () => {
    const start = TA_TEXT.indexOf('none')
    const end = TA_TEXT.indexOf('demo') + 4
    const nextTa = TA_TEXT.slice(0, start) + TA_TEXT.slice(end)
    const r = applyTaViewEdit(CRLF_TEXT, nextTa, start, start)
    const sStart = CRLF_TEXT.indexOf('none')
    const sEnd = CRLF_TEXT.indexOf('demo') + 4
    expect(r.nextView).toBe(CRLF_TEXT.slice(0, sStart) + CRLF_TEXT.slice(sEnd))
    expect(r.viewSelStart).toBe(sStart)
  })

  it('returns mapped selection unchanged when text is identical', () => {
    const r = applyTaViewEdit(CRLF_TEXT, TA_TEXT, 5, 8)
    expect(r.nextView).toBe(CRLF_TEXT)
    expect(r.viewSelStart).toBe(taToViewOffset(crPositions(CRLF_TEXT), 5))
    expect(r.viewSelEnd).toBe(taToViewOffset(crPositions(CRLF_TEXT), 8))
  })
})

describe('GCodeEditor with CRLF content', () => {
  async function openHighlightMenu(w: ReturnType<typeof mountEditor>, selection: [number, number]) {
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.setSelectionRange(selection[0], selection[1])
    await w.get('textarea').trigger('contextmenu', { clientX: 120, clientY: 90 })
    await nextTick()
    const menu = w.find('.gce-context-menu')
    const entry = menu.findAll('.gce-menu__item').find(btn => btn.text().includes('背景高亮'))!
    await entry.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    return menu.find('.gce-menu--nested')
  }

  it('stores selection highlights in source coordinates so they render at the selected text', async () => {
    const w = mountEditor()
    const target = 'X-Demo-Plugin: demo'
    const taStart = TA_TEXT.indexOf(target)
    const submenu = await openHighlightMenu(w, [taStart, taStart + target.length])
    await submenu.findAll('.gce-menu__item').find(btn => btn.text() === '黄色')!.trigger('click')
    await nextTick()
    const emitted = w.emitted('update:highlights')
    expect(emitted).toBeTruthy()
    const ranges = emitted![0][0] as Array<{ start: number; end: number }>
    expect(ranges).toHaveLength(1)
    expect(CRLF_TEXT.slice(ranges[0].start, ranges[0].end)).toBe(target)
    w.unmount()
  })

  it('copies the selected text rather than a shifted slice', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText, readText: vi.fn().mockResolvedValue('') }, configurable: true })
    const w = mountEditor()
    const target = 'X-Demo-Plugin: demo'
    const taStart = TA_TEXT.indexOf(target)
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.setSelectionRange(taStart, taStart + target.length)
    await w.get('textarea').trigger('contextmenu', { clientX: 120, clientY: 90 })
    await nextTick()
    await w.findAll('.gce-context-menu .gce-menu__item').find(btn => btn.text().includes('复制'))!.trigger('click')
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith(target)
    w.unmount()
  })

  it('keeps CRLF intact when typing into a CRLF document', async () => {
    const w = mountEditor()
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.value = `${TA_TEXT}x`
    textarea.setSelectionRange(TA_TEXT.length + 1, TA_TEXT.length + 1)
    await w.get('textarea').trigger('input')
    await nextTick()
    const emitted = w.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toBe(`${CRLF_TEXT}x`)
    w.unmount()
  })

  it('places the caret in TA coordinates after a selection transform', async () => {
    const w = mountEditor()
    const target = 'Host'
    const taStart = TA_TEXT.indexOf(target)
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    textarea.setSelectionRange(taStart, taStart + target.length)
    await w.get('textarea').trigger('contextmenu', { clientX: 120, clientY: 90 })
    await nextTick()
    const menu = w.find('.gce-context-menu')
    const entry = menu.findAll('.gce-menu__item').find(btn => btn.text().includes('编码转换'))!
    await entry.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    await menu.find('.gce-menu--nested').findAll('.gce-menu__item').find(btn => btn.text() === 'Base64 编码')!.trigger('click')
    await nextTick()
    await nextTick()
    const nextText = CRLF_TEXT.replace('Host', 'SG9zdA==')
    expect(w.emitted('update:modelValue')![0][0]).toBe(nextText)
    const taNext = toTaText(nextText)
    expect(textarea.selectionStart).toBe(taNext.indexOf('SG9zdA=='))
    expect(textarea.selectionEnd).toBe(taNext.indexOf('SG9zdA==') + 'SG9zdA=='.length)
    w.unmount()
  })

  it('reveals search matches at the correct TA selection offsets', async () => {
    const w = mountEditor()
    const vm = w.vm as unknown as { openSearch: () => void }
    vm.openSearch()
    await nextTick()
    const input = w.find('.gce-search-panel input, [class*="search"] input')
    expect(input.exists()).toBe(true)
    await input.setValue('X-Demo-Plugin')
    await nextTick()
    await nextTick()
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    const taStart = TA_TEXT.indexOf('X-Demo-Plugin')
    expect(textarea.selectionStart).toBe(taStart)
    expect(textarea.selectionEnd).toBe(taStart + 'X-Demo-Plugin'.length)
    w.unmount()
  })
})
