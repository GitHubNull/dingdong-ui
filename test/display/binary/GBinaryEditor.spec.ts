// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GBinaryEditor from '@/components/ui/display/GBinaryEditor.vue'
import type { BinaryHashRequest, BinaryHighlightRange } from '@/components/ui/display/binary/binaryTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const SAMPLE_BYTES = new Uint8Array([
  0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00,
  0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x20, 0x30, 0x31,
  0x30, 0x21, 0xde, 0xad, 0xbe, 0xef, 0x00, 0xff
])

afterEach(() => {
  vi.restoreAllMocks()
})

function mountEditor(props: Record<string, unknown> = {}) {
  return mount(GBinaryEditor, {
    global,
    props: {
      modelValue: new Uint8Array(SAMPLE_BYTES),
      bytesPerLine: 16,
      ...props
    }
  })
}

const hexCell = (offset: number) => `[data-offset="${offset}"][data-region="hex"]`
const asciiCell = (offset: number) => `[data-offset="${offset}"][data-region="ascii"]`

describe('GBinaryEditor 渲染与基础交互', () => {
  it('空数据时渲染空状态提示', () => {
    const w = mount(GBinaryEditor, { global, props: { modelValue: new Uint8Array(0) } })
    expect(w.find('[data-testid="binary-empty"]').exists()).toBe(true)
    expect(w.find('[data-testid="binary-grid"]').exists()).toBe(false)
  })

  it('渲染 010 风格偏移/Hex/ASCII 网格、状态栏、Minimap 与右侧 Data Inspector', () => {
    const w = mountEditor()
    expect(w.find('[data-testid="binary-toolbar"]').exists()).toBe(true)
    expect(w.find('[data-testid="binary-grid"]').exists()).toBe(true)
    expect(w.find('[data-testid="binary-minimap"]').exists()).toBe(true)
    expect(w.find('[data-testid="binary-side-panel"]').exists()).toBe(true)
    expect(w.find('[data-testid="binary-statusbar"]').exists()).toBe(true)

    expect(w.get(hexCell(0)).text()).toBe('4D')
    expect(w.get(asciiCell(0)).text()).toBe('M')
    expect(w.get(hexCell(3)).classes()).toContain('g-binary-editor__byte--zero')
    // Data Inspector 在偏移 0 读取 0x4D 0x5A（LE uint16 = 0x5A4D = 23117）
    expect(w.get('[data-testid="inspector-row-uint16"]').text()).toContain('23117')
  })

  it('编辑后仍接受宿主替换数据，不把下一次外部更新误认为 v-model 回传', async () => {
    const w = mountEditor()
    const root = w.get('[data-testid="g-binary-editor"]')
    await root.trigger('keydown', { key: 'a' })
    await root.trigger('keydown', { key: 'b' })
    await w.setProps({ modelValue: new Uint8Array([0x12, 0x34]) })
    expect(w.get(hexCell(0)).text()).toBe('12')
    expect(w.get(hexCell(1)).text()).toBe('34')
    expect(w.get('[data-testid="binary-btn-undo"]').attributes('disabled')).toBeDefined()
    w.unmount()
  })

  it('切换 LE / BE 字节序会即时更新 Data Inspector', async () => {
    const w = mountEditor()
    await w.get('[data-testid="inspector-endian-be"]').trigger('click')
    // BE uint16 = 0x4D5A = 19802
    expect(w.get('[data-testid="inspector-row-uint16"]').text()).toContain('19802')
  })

  it('每行字节数可在 auto / 8 / 16 间手动切换', async () => {
    const w = mountEditor({ bytesPerLine: 16 })
    expect(w.findAll('[data-line-index]')).toHaveLength(2)

    await w.get('[data-testid="binary-cols-8"]').trigger('click')
    expect(w.findAll('[data-line-index]')).toHaveLength(3)
  })
})

describe('GBinaryEditor 短行布局', () => {
  it('不满一行的数据仍预留整行 Hex/ASCII 宽度且不生成虚假字节', async () => {
    const w = mountEditor({ modelValue: new Uint8Array([1, 2, 3]), bytesPerLine: 16 })
    const grid = w.get('[data-testid="binary-grid"]')
    expect(grid.attributes('style')).toContain('--binary-hex-width: 387px')
    expect(w.findAll('[data-region="hex"]')).toHaveLength(3)
    await w.get('[data-testid="binary-cols-8"]').trigger('click')
    expect(grid.attributes('style')).toContain('--binary-hex-width: 196px')
    expect(w.findAll('[data-region="ascii"]')).toHaveLength(3)
    w.unmount()
  })
})

describe('GBinaryEditor 定长覆写编辑与撤销/重做', () => {
  it('Hex 区连续键入两位十六进制完成原位覆写且保持总长度不变，并支持撤销与重做', async () => {
    const w = mountEditor()
    const root = w.get('[data-testid="g-binary-editor"]')

    await root.trigger('keydown', { key: 'a' })
    expect(w.get(hexCell(0)).text()).toBe('A_')

    await root.trigger('keydown', { key: 'b' })
    expect(w.get(hexCell(0)).text()).toBe('AB')
    expect(w.get(hexCell(0)).classes()).toContain('g-binary-editor__byte--dirty')

    const emitted = w.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    const latest = emitted![emitted!.length - 1][0] as Uint8Array
    expect(latest.length).toBe(SAMPLE_BYTES.length)
    expect(latest[0]).toBe(0xab)

    await w.get('[data-testid="binary-btn-undo"]').trigger('click')
    expect(w.get(hexCell(0)).text()).toBe('4D')
    expect(w.get(hexCell(0)).classes()).not.toContain('g-binary-editor__byte--dirty')

    await w.get('[data-testid="binary-btn-redo"]').trigger('click')
    expect(w.get(hexCell(0)).text()).toBe('AB')
  })

  it('点击 ASCII 区后可直接键入可打印字符覆写字节', async () => {
    const w = mountEditor()
    await w.get(asciiCell(8)).trigger('pointerdown', { button: 0 })
    await w.get('[data-testid="g-binary-editor"]').trigger('keydown', { key: 'Z' })
    expect(w.get(hexCell(8)).text()).toBe('5A')
    expect(w.get(asciiCell(8)).text()).toBe('Z')
  })

  it('双击 Hex 单元格可通过内联输入框修改字节', async () => {
    const w = mountEditor()
    await w.get(hexCell(1)).trigger('dblclick')
    const input = w.get('[data-testid="binary-inline-input"]')
    await input.setValue('FF')
    await input.trigger('keydown', { key: 'Enter' })
    expect(w.get(hexCell(1)).text()).toBe('FF')
  })

  it('支持填充选区（Fill）并在 readonly 模式下禁用编辑入口', async () => {
    const w = mountEditor()
    ;(w.vm as unknown as { selectRange: (s: number, e: number) => void }).selectRange(0, 3)
    await w.vm.$nextTick()

    await w.get('[data-testid="binary-btn-fill"]').trigger('click')
    await w.get('[data-testid="binary-fill-input"]').setValue('99')
    await w.get('[data-testid="binary-fill-apply"]').trigger('click')

    for (let i = 0; i <= 3; i++) {
      expect(w.get(hexCell(i)).text()).toBe('99')
    }

    const ro = mountEditor({ readonly: true })
    expect(ro.find('[data-testid="binary-btn-undo"]').exists()).toBe(false)
    expect(ro.find('[data-testid="binary-btn-fill"]').exists()).toBe(false)
    expect(ro.get('[data-testid="binary-statusbar"]').text()).toContain('RO')
    await ro.get('[data-testid="g-binary-editor"]').trigger('keydown', { key: 'a' })
    await ro.get('[data-testid="g-binary-editor"]').trigger('keydown', { key: 'b' })
    expect(ro.get(hexCell(0)).text()).toBe('4D')
  })
})

describe('GBinaryEditor 查找替换 / 跳转 / 书签 / 高亮 / 宿主校验和', () => {
  it('支持 Hex 与 Text 搜索并执行覆写替换', async () => {
    const w = mountEditor()
    await w.get('[data-testid="binary-btn-replace"]').trigger('click')
    await w.get('[data-testid="search-mode-text"]').trigger('click')
    await w.get('[data-testid="binary-search-input"]').setValue('Hello')
    await flushPromises()

    expect(w.get('[data-testid="binary-search-count"]').text()).toBe('1 / 1')

    await w.get('[data-testid="binary-replace-input"]').setValue('World')
    await w.get('[data-testid="binary-replace-current"]').trigger('click')
    await flushPromises()

    const bytes = (w.vm as unknown as { getBytes: () => Uint8Array }).getBytes()
    const text = new TextDecoder().decode(bytes.slice(8, 13))
    expect(text).toBe('World')
  })

  it('支持跳转到指定偏移（0x 与十进制）', async () => {
    const w = mountEditor()
    await w.get('[data-testid="binary-btn-goto"]').trigger('click')
    await w.get('[data-testid="binary-goto-input"]').setValue('0x12')
    await w.get('[data-testid="binary-goto-submit"]').trigger('click')

    expect(w.get(hexCell(18)).classes()).toContain('g-binary-editor__byte--cursor')
  })

  it('支持书签增删与点击跳转', async () => {
    const w = mountEditor()
    ;(w.vm as unknown as { goToOffset: (o: number) => void }).goToOffset(18)
    await w.vm.$nextTick()

    await w.get('[data-testid="side-tab-bookmarks"]').trigger('click')
    await w.get('[data-testid="bookmark-label-input"]').setValue('Magic Signature')
    await w.get('[data-testid="bookmark-add-btn"]').trigger('click')

    expect(w.text()).toContain('Magic Signature')
    expect(w.get(hexCell(18)).classes()).toContain('g-binary-editor__byte--bookmarked')

    const delBtn = w.find('[data-testid^="bookmark-del-"]')
    await delBtn.trigger('click')
    expect(w.find('[data-testid="bookmarks-empty"]').exists()).toBe(true)
  })

  it('渲染预留 highlights 高亮区间与标签', () => {
    const highlights: BinaryHighlightRange[] = [
      { start: 0, end: 1, color: 'green', label: 'MZ Header' }
    ]
    const w = mountEditor({ highlights })
    const cell = w.get(hexCell(0))
    expect(cell.classes()).toContain('g-binary-editor__hl--green')
    expect(cell.attributes('title')).toBe('MZ Header')
  })

  it('未传 hashProvider 时隐藏校验和入口；传入后委托宿主异步计算并处理错误', async () => {
    const withoutProvider = mountEditor()
    expect(withoutProvider.find('[data-testid="binary-btn-checksum"]').exists()).toBe(false)
    expect(withoutProvider.find('[data-testid="side-tab-checksum"]').exists()).toBe(false)

    const hashProvider = vi.fn(async (req: BinaryHashRequest) => {
      if (req.algorithm === 'MD5') throw new Error('Backend unavailable')
      return `sha256-mock-${req.bytes.length}b`
    })

    const w = mountEditor({ hashProvider })
    expect(w.find('[data-testid="binary-btn-checksum"]').exists()).toBe(true)

    await w.get('[data-testid="binary-btn-checksum"]').trigger('click')
    await w.get('[data-testid="checksum-calc-btn"]').trigger('click')
    await flushPromises()

    expect(hashProvider).toHaveBeenCalledTimes(1)
    expect(w.get('[data-testid="checksum-result"]').text()).toContain('sha256-mock-24b')

    await w.get('[data-testid="checksum-algo-MD5"]').trigger('click')
    await w.get('[data-testid="checksum-calc-btn"]').trigger('click')
    await flushPromises()

    expect(w.get('[data-testid="checksum-error"]').text()).toContain('Backend unavailable')
  })

  it('异步数据源页加载后刷新网格与 Inspector，并向校验和传入真实字节', async () => {
    const bytes = new Uint8Array([0x4d, 0x5a, 0x12, 0x34])
    const hashProvider = vi.fn(async (request: BinaryHashRequest) => `hash-${request.bytes.length}`)
    const w = mountEditor({
      source: { size: () => bytes.length, read: async () => bytes },
      hashProvider
    })
    await flushPromises()
    expect(w.get(hexCell(0)).text()).toBe('4D')
    expect(w.get('[data-testid="inspector-row-uint16"]').text()).toContain('23117')
    await w.get('[data-testid="binary-btn-checksum"]').trigger('click')
    await w.get('[data-testid="checksum-calc-btn"]').trigger('click')
    await flushPromises()
    expect(hashProvider.mock.calls[0][0].bytes).toEqual(bytes)
    w.unmount()
  })

  it('宿主切换数据后不显示旧文档的迟到校验和', async () => {
    let finish!: (value: string) => void
    const hashProvider = vi.fn(() => new Promise<string>((resolve) => { finish = resolve }))
    const w = mountEditor({ hashProvider })
    await w.get('[data-testid="binary-btn-checksum"]').trigger('click')
    await w.get('[data-testid="checksum-calc-btn"]').trigger('click')
    await flushPromises()
    await w.setProps({ modelValue: new Uint8Array([1, 2, 3]) })
    finish('stale hash')
    await flushPromises()
    expect(w.find('[data-testid="checksum-result"]').exists()).toBe(false)
    w.unmount()
  })

  it('支持键盘方向键导航、Shift 扩展选区、自定义 searchProvider 与 BinaryDataSource', async () => {
    const searchProvider = vi.fn(async () => [{ offset: 18, length: 4 }])
    const backing = new Uint8Array(SAMPLE_BYTES)
    const w = mount(GBinaryEditor, {
      global,
      props: {
        bytesPerLine: 16,
        searchProvider,
        source: {
          size: () => backing.length,
          read: (offset: number, length: number) => backing.slice(offset, offset + length),
          write: (offset: number, bytes: Uint8Array) => { backing.set(bytes, offset) }
        }
      }
    })

    const root = w.get('[data-testid="g-binary-editor"]')
    await root.trigger('keydown', { key: 'ArrowRight' })
    expect(w.get(hexCell(1)).classes()).toContain('g-binary-editor__byte--cursor')

    await root.trigger('keydown', { key: 'ArrowRight', shiftKey: true })
    expect(w.get('[data-testid="status-selection"]').text()).toContain('2 B')

    await w.get('[data-testid="binary-btn-search"]').trigger('click')
    await w.get('[data-testid="binary-search-input"]').setValue('DE AD BE EF')
    await flushPromises()
    expect(searchProvider).toHaveBeenCalledTimes(1)
    expect(w.get('[data-testid="binary-search-count"]').text()).toBe('1 / 1')
  })
})
