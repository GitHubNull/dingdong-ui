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

describe('GCodeEditor context menu, encodings and QR', () => {
  async function openMenu(w: ReturnType<typeof mountEditor>, selection?: [number, number]) {
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    if (selection) textarea.setSelectionRange(selection[0], selection[1])
    await w.get('textarea').trigger('contextmenu', { clientX: 120, clientY: 90 })
    await nextTick()
    return w.find('.gce-context-menu')
  }

  it('shows default menu with highlighted hovered submenu and applies base64/url transforms', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText, readText: vi.fn().mockResolvedValue('') }, configurable: true })
    const w = mountEditor({ modelValue: 'foo bar', language: 'js' })
    const menu = await openMenu(w, [0, 3])
    expect(menu.exists()).toBe(true)
    expect(menu.text()).toContain('撤销')
    expect(menu.text()).toContain('生成二维码')

    const encodeEntry = menu.findAll('.gce-menu__item').find(btn => btn.text().includes('编码转换'))!
    await encodeEntry.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    expect(encodeEntry.classes()).toContain('gce-menu__item--active')
    const submenu = menu.find('.gce-menu--nested')
    expect(submenu.exists()).toBe(true)
    const b64 = submenu.findAll('.gce-menu__item').find(btn => btn.text() === 'Base64 编码')!
    await b64.trigger('click')
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['Zm9v bar'])
    expect(w.find('.gce-context-menu').exists()).toBe(false)

    const w2 = mountEditor({ modelValue: 'Zm9v' })
    const m2 = await openMenu(w2, [0, 4])
    const entry2 = m2.findAll('.gce-menu__item').find(btn => btn.text().includes('编码转换'))!
    await entry2.trigger('click')
    await nextTick()
    await m2.findAll('.gce-menu--nested .gce-menu__item').find(btn => btn.text() === 'Base64 解码')!.trigger('click')
    await nextTick()
    expect(w2.emitted('update:modelValue')?.[0]).toEqual(['foo'])
    expect(w2.emitted('error')).toBeUndefined()

    const w3 = mountEditor({ modelValue: '!!!' })
    const m3 = await openMenu(w3, [0, 3])
    const entry3 = m3.findAll('.gce-menu__item').find(btn => btn.text().includes('编码转换'))!
    await entry3.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    await m3.findAll('.gce-menu--nested .gce-menu__item').find(btn => btn.text() === 'Base64 解码')!.trigger('click')
    await nextTick()
    expect(w3.emitted('update:modelValue')).toBeUndefined()
    expect(w3.emitted('error')?.[0]?.[0]).toBe('无法解码选中文本')

    const w4 = mountEditor({ modelValue: 'a b' })
    const m4 = await openMenu(w4, [0, 3])
    const entry4 = m4.findAll('.gce-menu__item').find(btn => btn.text().includes('编码转换'))!
    await entry4.element.parentElement!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    await m4.findAll('.gce-menu--nested .gce-menu__item').find(btn => btn.text() === 'URL 编码')!.trigger('click')
    await nextTick()
    expect(w4.emitted('update:modelValue')?.[0]).toEqual(['a%20b'])
    w.unmount(); w2.unmount(); w3.unmount(); w4.unmount()
  })

  it('supports copy/cut/paste/selectAll actions', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const readText = vi.fn().mockResolvedValue('NEW')
    Object.defineProperty(navigator, 'clipboard', { value: { writeText, readText }, configurable: true })
    const w = mountEditor({ modelValue: 'hello world' })
    const menu = await openMenu(w, [0, 5])
    const items = () => w.findAll('.gce-context-menu .gce-menu__item')
    await items().find(btn => btn.text().includes('复制'))!.trigger('click')
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('hello')
    await nextTick()
    const m2 = await openMenu(w)
    await w.findAll('.gce-context-menu .gce-menu__item').find(btn => btn.text().includes('剪切'))!.trigger('click')
    await Promise.resolve()
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([' world'])
    const m3 = await openMenu(w, [0, 0])
    await w.findAll('.gce-context-menu .gce-menu__item').find(btn => btn.text().includes('粘贴'))!.trigger('click')
    await Promise.resolve(); await Promise.resolve()
    await nextTick()
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['NEW world'])
    const m4 = await openMenu(w)
    await w.findAll('.gce-context-menu .gce-menu__item').find(btn => btn.text().includes('全选'))!.trigger('click')
    const textarea = w.get('textarea').element as HTMLTextAreaElement
    expect(textarea.selectionStart).toBe(0)
    expect(textarea.selectionEnd).toBe(textarea.value.length)
    void menu; void m2; void m3; void m4
    w.unmount()
  })

  it('opens QR dialog for selection and enforces 256 character limit', async () => {
    const w = mountEditor({ modelValue: 'hello world' })
    const menu = await openMenu(w, [0, 5])
    await menu.findAll('.gce-menu__item').find(btn => btn.text() === '生成二维码')!.trigger('click')
    await nextTick()
    const dialog = w.find('.gce-qr')
    expect(dialog.exists()).toBe(true)
    expect(dialog.find('.gce-qr__svg').exists()).toBe(true)
    expect(dialog.find('.gce-qr__fg').attributes('d')?.length).toBeGreaterThan(100)
    expect(dialog.text()).toContain('5 个字符')
    await dialog.find('.gce-qr__close').trigger('click')
    await nextTick()
    expect(w.find('.gce-qr').exists()).toBe(false)
    w.unmount()

    const longText = 'A'.repeat(257)
    const w2 = mountEditor({ modelValue: longText })
    const m2 = await openMenu(w2, [0, 257])
    await m2.findAll('.gce-menu__item').find(btn => btn.text() === '生成二维码')!.trigger('click')
    await nextTick()
    expect(w2.find('.gce-qr__svg').exists()).toBe(false)
    expect(w2.find('.gce-qr__message').text()).toContain('最多支持 256 个字符')
    expect(w2.find('.gce-qr__message').text()).toContain('257')
    w2.unmount()
  })

  it('supports custom menu, extra menu and limits nesting to five levels', async () => {
    const action = vi.fn()
    const w = mountEditor({
      contextMenu: [{ id: 'custom', label: '自定义动作', action: (ctx: any, api: any) => { action(ctx, api); api.setValue('CUSTOM', 6, 6) } }]
    })
    const menu = await openMenu(w, [0, 5])
    expect(menu.findAll('.gce-menu__item').length).toBe(1)
    expect(menu.text()).not.toContain('编码转换')
    await menu.find('.gce-menu__item').trigger('click')
    await nextTick()
    expect(action).toHaveBeenCalledTimes(1)
    expect(action.mock.calls[0][0].selection).toBe('const')
    expect(action.mock.calls[0][0].hasSelection).toBe(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['CUSTOM'])
    w.unmount()

    const extraAction = vi.fn()
    const w2 = mountEditor({ contextMenuExtra: [{ id: 'extra', label: '我的扩展', action: extraAction }] })
    const m2 = await openMenu(w2, [0, 1])
    expect(m2.text()).toContain('编码转换')
    expect(m2.text()).toContain('我的扩展')
    await m2.findAll('.gce-menu__item').find(btn => btn.text() === '我的扩展')!.trigger('click')
    expect(extraAction).toHaveBeenCalledTimes(1)
    w2.unmount()

    const deep = {
      id: 'l1', label: 'L1', children: [{
        id: 'l2', label: 'L2', children: [{
          id: 'l3', label: 'L3', children: [{
            id: 'l4', label: 'L4', children: [{
              id: 'l5', label: 'L5', children: [{ id: 'l6', label: 'L6' }]
            }]
          }]
        }]
      }]
    }
    const w3 = mountEditor({ contextMenu: [deep] })
    await openMenu(w3)
    for (const label of ['L1', 'L2', 'L3', 'L4']) {
      const btn = w3.findAll('.gce-menu__item').find(item => item.text() === label)!
      await btn.trigger('click')
      await nextTick()
    }
    const l5 = w3.findAll('.gce-menu__item').find(item => item.text() === 'L5')!
    expect(l5.exists()).toBe(true)
    expect(l5.find('.gce-menu__arrow').exists()).toBe(false)
    expect(w3.text()).not.toContain('L6')
    w3.unmount()
  })

  it('disables editing actions in readonly mode', async () => {
    const w = mountEditor({ modelValue: 'foo bar', readonly: true })
    const menu = await openMenu(w, [0, 3])
    const item = (label: string) => menu.findAll('.gce-menu__item').find(btn => btn.text().includes(label))!
    expect(item('剪切').attributes('disabled')).toBeDefined()
    expect(item('粘贴').attributes('disabled')).toBeDefined()
    expect(item('编码转换').attributes('disabled')).toBeDefined()
    expect(item('复制').attributes('disabled')).toBeUndefined()
    expect(item('生成二维码').attributes('disabled')).toBeUndefined()
    await item('生成二维码').trigger('click')
    await nextTick()
    expect(w.find('.gce-qr').exists()).toBe(true)
    w.unmount()
  })

  it('closes menu on outside click and Escape', async () => {
    const w = mountEditor()
    await openMenu(w)
    expect(w.find('.gce-context-menu').exists()).toBe(true)
    window.dispatchEvent(new Event('keydown'))
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(w.find('.gce-context-menu').exists()).toBe(false)
    await openMenu(w)
    expect(w.find('.gce-context-menu').exists()).toBe(true)
    window.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(w.find('.gce-context-menu').exists()).toBe(false)
    w.unmount()
  })
})
