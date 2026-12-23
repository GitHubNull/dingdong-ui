// @vitest-environment happy-dom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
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
  }) as VueWrapper<any>
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

async function openContextMenu(w: VueWrapper<any>, start: number, end: number, textareaIndex = 0) {
  const area = w.findAll('textarea')[textareaIndex]
  const el = area.element as HTMLTextAreaElement
  el.setSelectionRange(start, end)
  await area.trigger('contextmenu', { clientX: 120, clientY: 90 })
  await nextTick()
  return w.find('.gce-context-menu')
}

async function clickMenuItem(w: VueWrapper<any>, label: string) {
  const item = w.findAll('.gce-menu__item').find(btn => btn.text().includes(label) && btn.isVisible())
  expect(item, `menu item ${label}`).toBeTruthy()
  await item!.trigger('click')
  await nextTick()
}

describe('GCodeEditor 代码折叠', () => {
  const jsonText = '{\n  "a": [\n    1,\n    2\n  ],\n  "b": 2\n}'

  it('折叠/展开 JSON 块不改 modelValue，折叠视图编辑不丢隐藏行', async () => {
    const w = mountEditor({ modelValue: jsonText, language: 'json' })
    await nextTick()
    const foldBtns = w.findAll('.gce-gutter__fold').filter(b => b.attributes('data-fold-state') !== 'none')
    expect(foldBtns.length).toBe(2)

    await foldBtns[1].trigger('click')
    await nextTick()
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.find('.gce-gutter__fold--collapsed').exists()).toBe(true)
    const numbers = w.findAll('.gce-gutter__num').map(n => n.text())
    expect(numbers).toEqual(['1', '2', '6', '7'])
    const area = w.get('textarea').element as HTMLTextAreaElement
    expect(area.value).toBe('{\n  "a": [\n  "b": 2\n}')
    expect(w.find('.gce-hl__fold-ellipsis').exists()).toBe(true)

    // 在折叠头行末尾插入注释，隐藏内容必须保留
    area.setSelectionRange(10, 10)
    area.value = area.value.slice(0, 10) + ' // x' + area.value.slice(10)
    area.setSelectionRange(15, 15)
    await w.get('textarea').trigger('input')
    await nextTick()
    const emitted = w.emitted('update:modelValue')!
    expect(emitted[emitted.length - 1]).toEqual(['{\n  "a": [ // x\n    1,\n    2\n  ],\n  "b": 2\n}'])
    w.unmount()
  })

  it('支持 JS/Go/XML 折叠与 foldable=false 关闭折叠列', async () => {
    const goCode = 'func main() {\n  x := 1\n  y := 2\n}\n'
    const goW = mountEditor({ modelValue: goCode, language: 'golang' })
    await nextTick()
    expect(goW.findAll('.gce-gutter__fold').some(b => b.attributes('data-fold-state') === 'open')).toBe(true)
    await goW.find('.gce-gutter__fold[data-fold-state="open"]').trigger('click')
    await nextTick()
    expect(goW.findAll('.gce-gutter__num').map(n => n.text())).toEqual(['1', '5'])
    goW.unmount()

    const xmlW = mountEditor({ modelValue: '<root>\n  <item>A</item>\n</root>', language: 'xml' })
    await nextTick()
    expect(xmlW.findAll('.gce-gutter__fold').some(b => b.attributes('data-fold-state') === 'open')).toBe(true)
    xmlW.unmount()

    const offW = mountEditor({ modelValue: jsonText, language: 'json', foldable: false })
    await nextTick()
    expect(offW.findAll('.gce-gutter__fold').length).toBe(0)
    offW.unmount()
  })
})

describe('GCodeEditor 同文档分屏对照', () => {
  const manyLines = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n')

  it('左右/上下分屏渲染双视图，改一边另一边同步并对外 emit', async () => {
    const w = mountEditor({ modelValue: 'hello world', splitLayout: 'horizontal' })
    await nextTick()
    expect(w.findAll('textarea').length).toBe(2)
    expect(w.find('[data-pane-key="b"]').exists()).toBe(true)

    const a = w.findAll('textarea')[0]
    const areaA = a.element as HTMLTextAreaElement
    areaA.value = 'HELLO world'
    areaA.setSelectionRange(5, 5)
    await a.trigger('input')
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['HELLO world'])
    expect((w.findAll('textarea')[1].element as HTMLTextAreaElement).value).toBe('HELLO world')

    await w.get('[data-testid="split-vertical-btn"]').trigger('click')
    expect(w.emitted('update:splitLayout')?.slice(-1)[0]).toEqual(['vertical'])
    await w.get('[data-testid="split-close-btn"]').trigger('click')
    await nextTick()
    expect(w.findAll('textarea').length).toBe(1)
    w.unmount()
  })

  it('支持联动、独立与参考屏锁定三种滚动模式及自定义锁定提示文字', async () => {
    const w = mountEditor({
      modelValue: manyLines, splitLayout: 'horizontal', autoResize: false, maxHeight: '120px',
      splitLockTooltip: '自定义已锁定提示', splitUnlockTooltip: '自定义未锁定提示'
    })
    await nextTick()
    await w.get('[data-testid="split-mode-linked"]').trigger('click')
    expect(w.emitted('update:splitScrollMode')?.slice(-1)[0]).toEqual(['linked'])

    const areas = w.findAll('textarea')
    const el0 = areas[0].element as HTMLTextAreaElement
    el0.scrollTop = 50
    el0.scrollLeft = 12
    await areas[0].trigger('scroll')
    expect((areas[1].element as HTMLTextAreaElement).scrollTop).toBe(50)

    await w.get('[data-testid="split-mode-independent"]').trigger('click')
    el0.scrollTop = 80
    await areas[0].trigger('scroll')
    expect((w.findAll('textarea')[1].element as HTMLTextAreaElement).scrollTop).toBe(50)

    // 锁定 b 为参考屏，b 保持锁定时的滚动位置不随操作滚动，a 可滚动
    const beforeLock = w.findAll('textarea')[1].element as HTMLTextAreaElement
    beforeLock.scrollTop = 10
    await w.findAll('textarea')[1].trigger('scroll')
    await w.get('[data-testid="split-lock-b"]').trigger('click')
    await nextTick()
    expect(w.emitted('update:splitScrollMode')?.slice(-1)[0]).toEqual(['locked'])
    const lockedBtn = w.get('[data-testid="split-lock-b"]')
    expect(lockedBtn.attributes('aria-pressed')).toBe('true')
    expect(lockedBtn.attributes('title')).toBe('自定义已锁定提示')

    const bArea = w.findAll('textarea')[1].element as HTMLTextAreaElement
    expect(bArea.classList.contains('gce-pane__textarea--locked')).toBe(true)
    bArea.scrollTop = 33
    await w.findAll('textarea')[1].trigger('scroll')
    expect(bArea.scrollTop).toBe(10)

    await w.get('[data-testid="split-lock-b"]').trigger('click')
    await nextTick()
    expect(w.get('[data-testid="split-lock-b"]').attributes('title')).toBe('自定义未锁定提示')
    w.unmount()
  })
})

describe('GCodeEditor Hex/Unhex 与大小写转换', () => {
  it('右键编码菜单按 hexFormat 与预设编码、Unhex 解码', async () => {
    const w = mountEditor({ modelValue: '\u00af', hexFormat: { prefix: '0x', separator: ',', uppercase: true } })
    await openContextMenu(w, 0, 1)
    await clickMenuItem(w, '编码转换')
    await clickMenuItem(w, 'Hex 编码')
    await clickMenuItem(w, '按当前格式编码')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['0xC2,0xAF'])
    w.unmount()

    const w2 = mountEditor({ modelValue: 'Ab' })
    await openContextMenu(w2, 0, 2)
    await clickMenuItem(w2, '编码转换')
    await clickMenuItem(w2, 'Hex 编码')
    await clickMenuItem(w2, '0xff,0x01')
    expect(w2.emitted('update:modelValue')?.[0]).toEqual(['0x41,0x62'])
    w2.unmount()

    const w3 = mountEditor({ modelValue: '0x41 0x62' })
    await openContextMenu(w3, 0, 9)
    await clickMenuItem(w3, '编码转换')
    await clickMenuItem(w3, 'Unhex 解码')
    expect(w3.emitted('update:modelValue')?.[0]).toEqual(['Ab'])
    w3.unmount()
  })

  it('右键大小写菜单与快捷键 Mod+Shift+U / Mod+Shift+L 生效', async () => {
    const w = mountEditor({ modelValue: 'hello world' })
    ;(w.get('textarea').element as HTMLTextAreaElement).setSelectionRange(0, 11)
    await w.get('textarea').trigger('keydown', { key: 'u', ctrlKey: true, shiftKey: true })
    await nextTick()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['HELLO WORLD'])

    await openContextMenu(w, 0, 11)
    await clickMenuItem(w, '大小写转换')
    await clickMenuItem(w, '转为小写')
    const emits = w.emitted('update:modelValue')!
    expect(emits[emits.length - 1]).toEqual(['hello world'])
    w.unmount()
  })
})

describe('GCodeEditor 多标签与全局搜索替换', () => {
  it('最多 5 个标签，超限提示且新增按钮禁用，可继续关闭后新增', async () => {
    const w = mountEditor({ multiTab: true })
    await nextTick()
    for (let i = 0; i < 4; i++) {
      await w.get('[data-testid="gce-tab-add"]').trigger('click')
      await nextTick()
    }
    expect(w.findAll('.gce-tab').length).toBe(5)
    expect(w.get('[data-testid="gce-tab-add"]').attributes('disabled')).toBeDefined()

    ;(w.vm as any).addTab()
    await nextTick()
    expect(w.emitted('error')?.slice(-1)[0]).toEqual(['最多同时编辑 5 个标签'])
    expect(w.findAll('.gce-tab').length).toBe(5)

    const tabIds = w.findAll('.gce-tab').map(el => el.attributes('data-tab-id')!)
    await w.get(`[data-testid="gce-tab-close-${tabIds[4]}"]`).trigger('click')
    await nextTick()
    expect(w.findAll('.gce-tab').length).toBe(4)
    await w.get('[data-testid="gce-tab-add"]').trigger('click')
    await nextTick()
    expect(w.findAll('.gce-tab').length).toBe(5)
    w.unmount()
  })

  it('多标签切换互不覆盖内容，支持双击重命名与关闭', async () => {
    const tabs = [
      { id: 'a', label: 'one.txt', content: 'first content' },
      { id: 'b', label: 'two.txt', content: 'second content' }
    ]
    const w = mountEditor({ multiTab: true, tabs, activeTabId: 'a', modelValue: 'first content' })
    await nextTick()
    await w.get('textarea').setValue('first content edited')
    await nextTick()

    await w.findAll('.gce-tab')[1].trigger('click')
    await nextTick()
    expect(w.emitted('update:activeTabId')?.slice(-1)[0]).toEqual(['b'])
    expect((w.get('textarea').element as HTMLTextAreaElement).value).toBe('second content')

    await w.findAll('.gce-tab')[0].trigger('click')
    await nextTick()
    expect((w.get('textarea').element as HTMLTextAreaElement).value).toBe('first content edited')

    const secondLabel = w.findAll('.gce-tab__label')[1]
    await secondLabel.trigger('dblclick')
    const input = w.get('.gce-tab__input')
    await input.setValue('renamed.txt')
    await input.trigger('keydown', { key: 'Enter' })
    expect(w.findAll('.gce-tab__label')[1].text()).toBe('renamed.txt')

    await w.get('[data-testid="gce-tab-close-a"]').trigger('click')
    await nextTick()
    expect(w.findAll('.gce-tab').length).toBe(1)
    expect((w.get('textarea').element as HTMLTextAreaElement).value).toBe('second content')
    w.unmount()
  })

  it('多标签跨标签全局搜索过滤与全局单处/全部替换', async () => {
    const tabs = [
      { id: 'a', label: 'a.json', content: 'foo one\nbar' },
      { id: 'b', label: 'b.txt', content: 'foo two\nfoo three' }
    ]
    const w = mountEditor({ multiTab: true, tabs, activeTabId: 'a', modelValue: 'foo one\nbar' })
    await nextTick()
    await w.get('textarea').trigger('keydown', { key: 'f', ctrlKey: true })
    await nextTick()
    expect(w.find('[data-testid="gce-all-tabs-toggle"]').exists()).toBe(true)
    await w.get('[data-testid="gce-all-tabs-toggle"]').trigger('click')
    const searchInput = w.find('.gce-search__input')
    await searchInput.setValue('foo')
    await nextTick()
    expect(w.findAll('.gce-global-results__item').length).toBe(3)
    expect(w.find('.gce-global-results').text()).toContain('3 处匹配 · 2 个标签')

    // 点击第 2 个匹配切到 b 标签
    await w.get('[data-testid="gce-global-match-1"]').trigger('click')
    await nextTick()
    await flushPromises()
    expect(w.emitted('update:activeTabId')?.slice(-1)[0]).toEqual(['b'])
    expect((w.get('textarea').element as HTMLTextAreaElement).value).toContain('foo two')

    // 全局全部替换
    const replaceInput = w.find('.gce-search__input-wrap--replace input')
    await replaceInput.setValue('baz')
    await w.get('[data-testid="gce-replace-all-btn"]').trigger('click')
    await nextTick()
    await flushPromises()
    const emittedTabs = w.emitted('update:tabs')!
    const lastTabs = emittedTabs[emittedTabs.length - 1][0] as Array<{ id: string; content: string }>
    expect(lastTabs.find(t => t.id === 'a')?.content).toBe('baz one\nbar')
    expect(lastTabs.find(t => t.id === 'b')?.content).toBe('baz two\nbaz three')
    expect(w.findAll('.gce-global-results__item').length).toBe(0)
    w.unmount()
  })
})

describe('GCodeEditor 打开与另存为编码', () => {
  it('另存为按所选编码生成字节并 emit save-as，默认 UTF-8', async () => {
    const w = mountEditor({ modelValue: 'A中', exportFileName: 'demo', saveEncoding: 'utf-8' })
    await w.get('[data-testid="save-as-btn"]').trigger('click')
    const first = w.emitted('save-as')?.[0]?.[0] as { name: string; encoding: string; bytes: Uint8Array }
    expect(first.name).toBe('demo.txt')
    expect(first.encoding).toBe('utf-8')
    expect(Array.from(first.bytes.slice(0, 2))).toEqual([0x41, 0xe4])

    await w.get('[data-testid="save-encoding-select"]').setValue('utf-16le')
    await w.get('[data-testid="save-as-btn"]').trigger('click')
    const second = w.emitted('save-as')?.[1]?.[0] as { encoding: string; bytes: Uint8Array }
    expect(second.encoding).toBe('utf-16le')
    expect(Array.from(second.bytes)).toEqual([0xff, 0xfe, 0x41, 0x00, 0x2d, 0x4e])

    // expose saveAs 覆盖编码 utf-8-bom
    ;(w.vm as any).saveAs('utf-8-bom')
    const third = w.emitted('save-as')?.[2]?.[0] as { encoding: string; bytes: Uint8Array }
    expect(third.encoding).toBe('utf-8-bom')
    expect(Array.from(third.bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
    w.unmount()
  })

  it('按所选编码打开文件：单标签替换内容并 emit，多标签新建标签', async () => {
    const w = mountEditor({ modelValue: 'old', openEncoding: 'utf-16le' })
    const input = w.get('input[type="file"]')
    const file = new File([new Uint8Array([0x41, 0x00, 0x2d, 0x4e])], 'a.txt')
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
    await input.trigger('change')
    await flushPromises()
    await nextTick()
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['A中'])
    expect(w.emitted('open-file')?.[0]?.[0]).toMatchObject({ name: 'a.txt', content: 'A中', encoding: 'utf-16le' })
    w.unmount()

    // UTF-16LE BOM 自动识别
    const w2 = mountEditor({ modelValue: 'old', multiTab: true, openEncoding: 'utf-16le' })
    const input2 = w2.get('input[type="file"]')
    const file2 = new File([new Uint8Array([0xff, 0xfe, 0x7b, 0x00])], 'cfg.json')
    Object.defineProperty(input2.element, 'files', { value: [file2], configurable: true })
    await input2.trigger('change')
    await flushPromises()
    await nextTick()
    expect(w2.findAll('.gce-tab').length).toBe(2)
    expect(w2.findAll('.gce-tab__label').slice(-1)[0]?.text()).toBe('cfg.json')
    expect((w2.get('textarea').element as HTMLTextAreaElement).value).toBe('{')
    w2.unmount()
  })
})

describe('GCodeEditor 分屏占比拖拽调整', () => {
  function mockViewsRect(w: VueWrapper<any>, width: number, height: number) {
    const views = w.get('.gce-views')
    vi.spyOn(views.element, 'getBoundingClientRect').mockReturnValue({
      left: 0, top: 0, x: 0, y: 0, width, height, right: width, bottom: height, toJSON: () => ({})
    } as DOMRect)
    return views
  }

  const flexGrows = (w: VueWrapper<any>) => w.findAll('.gce-view-cell').map(c => (c.element as HTMLElement).style.flexGrow)

  it('默认五五开，左右分屏鼠标拖动调整宽度占比并钳制在 15%~85%', async () => {
    const off = mountEditor({ splitLayout: 'off' })
    expect(off.find('[data-testid="split-divider"]').exists()).toBe(false)
    expect(off.find('.gce-view-cell').attributes('style') || '').not.toContain('flex-grow')
    off.unmount()

    const w = mountEditor({ splitLayout: 'horizontal' })
    const divider = w.get('[data-testid="split-divider"]')
    expect(divider.attributes('role')).toBe('separator')
    expect(divider.attributes('aria-orientation')).toBe('vertical')
    expect(divider.attributes('aria-valuenow')).toBe('50')
    expect(divider.attributes('title')).toContain('拖动')
    expect(flexGrows(w)).toEqual(['0.5', '0.5'])

    mockViewsRect(w, 1000, 400)
    await divider.trigger('mousedown', { button: 0, clientX: 500 })
    expect(document.body.style.userSelect).toBe('none')
    expect(document.body.style.cursor).toBe('col-resize')
    expect(w.get('[data-testid="split-divider"]').classes()).toContain('gce-split-divider--dragging')

    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 800 }))
    await nextTick()
    expect(flexGrows(w)).toEqual(['0.8', '0.2'])
    expect(w.emitted('update:splitRatio')?.slice(-1)[0]).toEqual([0.8])
    expect(w.get('[data-testid="split-divider"]').attributes('aria-valuenow')).toBe('80')

    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 3000 }))
    await nextTick()
    expect(flexGrows(w)).toEqual(['0.85', '0.15'])
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: -3000 }))
    await nextTick()
    expect(flexGrows(w)).toEqual(['0.15', '0.85'])

    document.dispatchEvent(new MouseEvent('mouseup'))
    await nextTick()
    expect(document.body.style.userSelect).toBe('')
    expect(document.body.style.cursor).toBe('')
    expect(w.get('[data-testid="split-divider"]').classes()).not.toContain('gce-split-divider--dragging')
    w.unmount()
  })

  it('上下分屏鼠标拖动调整高度占比、双击恢复 50:50、键盘方向键微调', async () => {
    const w = mountEditor({ splitLayout: 'vertical', splitRatio: 0.5 })
    const divider = w.get('[data-testid="split-divider"]')
    expect(divider.attributes('aria-orientation')).toBe('horizontal')
    mockViewsRect(w, 600, 800)

    await divider.trigger('mousedown', { button: 0, clientY: 400 })
    expect(document.body.style.cursor).toBe('row-resize')
    document.dispatchEvent(new MouseEvent('mousemove', { clientY: 240 }))
    await nextTick()
    expect(flexGrows(w)).toEqual(['0.3', '0.7'])
    document.dispatchEvent(new MouseEvent('mouseup'))
    await nextTick()

    await divider.trigger('dblclick')
    expect(flexGrows(w)).toEqual(['0.5', '0.5'])

    await divider.trigger('keydown', { key: 'ArrowDown' })
    expect(flexGrows(w)).toEqual(['0.55', '0.45'])
    await divider.trigger('keydown', { key: 'ArrowUp', shiftKey: true })
    expect(flexGrows(w)).toEqual(['0.45', '0.55'])
    w.unmount()
  })

  it('外部 splitRatio 受控同步，拖拽中途关闭分屏或卸载均清理全局监听', async () => {
    const w = mountEditor({ splitLayout: 'horizontal', splitRatio: 0.7 })
    expect(w.get('[data-testid="split-divider"]').attributes('aria-valuenow')).toBe('70')
    await w.setProps({ splitRatio: 0.4 })
    expect(flexGrows(w)).toEqual(['0.4', '0.6'])
    expect(w.get('[data-testid="split-divider"]').attributes('aria-valuenow')).toBe('40')

    await w.get('[data-testid="split-divider"]').trigger('keydown', { key: 'ArrowLeft' })
    expect(flexGrows(w)).toEqual(['0.35', '0.65'])

    mockViewsRect(w, 1000, 400)
    await w.get('[data-testid="split-divider"]').trigger('mousedown', { button: 0, clientX: 350 })
    expect(document.body.style.userSelect).toBe('none')
    await w.setProps({ splitLayout: 'off' })
    await nextTick()
    expect(document.body.style.userSelect).toBe('')
    expect(document.body.style.cursor).toBe('')
    expect(w.find('[data-testid="split-divider"]').exists()).toBe(false)

    await w.setProps({ splitLayout: 'horizontal' })
    await w.get('[data-testid="split-divider"]').trigger('mousedown', { button: 0, clientX: 350 })
    expect(document.body.style.userSelect).toBe('none')
    w.unmount()
    expect(document.body.style.userSelect).toBe('')
    expect(document.body.style.cursor).toBe('')
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 900 }))
  })
})
