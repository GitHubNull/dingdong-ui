// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpMessageViewer from '@/components/ui/display/GHttpMessageViewer.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

function p2(n: number): string { return String(n).padStart(2, '0') }

/** 带 v-model:request / v-model:response 的真实消费方挂载方式 */
function mountControlled(initial: string, kind: 'request' | 'response', props: Record<string, unknown> = {}) {
  const Comp = defineComponent({
    components: { GHttpMessageViewer },
    setup() {
      const payload = ref<{ content: string }>({ content: initial })
      return { payload, extraProps: props }
    },
    template: kind === 'request'
      ? `<GHttpMessageViewer v-model:request="payload" :panels="'request'" v-bind="extraProps" />`
      : `<GHttpMessageViewer v-model:response="payload" :panels="'response'" v-bind="extraProps" />`
  })
  const w = mount(Comp, { global, attachTo: document.body })
  return { w, contentRef: () => (w.vm as unknown as { payload: { content: string } }).payload.content }
}

async function replaceAllWith(w: ReturnType<typeof mount>, query: string, replacement: string) {
  await w.get('[data-testid="search-input"]').setValue(query)
  await w.get('[data-testid="replace-input"]').setValue(replacement)
  await w.get('[data-testid="replace-all-btn"]').trigger('click')
  await nextTick()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('GHttpMessageViewer 搜索匹配与替换', () => {
  it('齿轮 opt-whole-word 全词匹配开关保留并同时作用于搜索计数与替换', async () => {
    const text = 'foo bar foo-bar foobar\n'
    const { w, contentRef } = mountControlled(text, 'request', { view: 'raw', editable: true, searchDefaults: { wholeWord: false } })
    await w.get('[data-testid="search-settings"]').trigger('click')
    const whole = w.get('[data-testid="opt-whole-word"] input')
    await whole.setValue(true)
    await w.get('[data-testid="search-input"]').setValue('foo')
    await new Promise(r => setTimeout(r, 180))
    await nextTick()
    expect(w.get('[data-testid="match-count"]').text()).toContain('/ 2')

    // 未取消齿轮直接点击全部替换（读取当前齿轮 options 即时生效，无需等防抖）
    await w.get('[data-testid="replace-input"]').setValue('OK')
    await w.get('[data-testid="replace-all-btn"]').trigger('click')
    await nextTick()
    await nextTick()
    expect(contentRef()).toBe('OK bar OK-bar foobar\n')
    expect(w.get('[data-testid="match-count"]').text()).toContain('无匹配')
    w.unmount()
  })

  it('关键词替换：替换下一个连续推进、替换上一个连续回退、替换当前只改当前处', async () => {
    const { w, contentRef } = mountControlled('foo foo foo\n', 'request', { view: 'raw', editable: true })
    await w.get('[data-testid="search-input"]').setValue('foo')
    await w.get('[data-testid="replace-input"]').setValue('bar')

    await w.get('[data-testid="replace-next"]').trigger('click')
    expect(contentRef()).toBe('bar foo foo\n')
    await w.get('[data-testid="replace-next"]').trigger('click')
    expect(contentRef()).toBe('bar bar foo\n')
    await w.get('[data-testid="replace-prev"]').trigger('click')
    await nextTick()
    // prev 以替换后游标向前找一个剩余匹配
    expect(contentRef().split('bar').length - 1).toBe(3)

    const w2 = mountControlled('foo foo foo\n', 'request', { view: 'raw', editable: true })
    await w2.w.get('[data-testid="search-input"]').setValue('foo')
    await new Promise(r => setTimeout(r, 180))
    await nextTick()
    await w2.w.get('[data-testid="replace-input"]').setValue('bar')
    await w2.w.get('[data-testid="replace-current"]').trigger('click')
    await nextTick()
    expect(w2.contentRef()).toBe('bar foo foo\n')
    w.unmount()
    w2.w.unmount()
  })

  it('正则替换展开捕获组 $1，大小写敏感开关生效', async () => {
    const { w, contentRef } = mountControlled('id=12 id=34 ID=56\n', 'request', { view: 'raw', editable: true })
    await w.get('[data-testid="search-settings"]').trigger('click')
    await w.get('[data-testid="opt-regex"] input').setValue(true)
    await w.get('[data-testid="search-input"]').setValue('id=(\\d+)')
    await replaceAllWith(w, 'id=(\\d+)', '[$1]')
    expect(contentRef()).toBe('[12] [34] [56]\n')

    const c = mountControlled('foo Foo foo\n', 'request', { view: 'raw', editable: true })
    await c.w.get('[data-testid="search-settings"]').trigger('click')
    await c.w.get('[data-testid="opt-case"] input').setValue(true)
    await replaceAllWith(c.w, 'foo', 'X')
    expect(c.contentRef()).toBe('X Foo X\n')
    w.unmount()
    c.w.unmount()
  })

  it('选区替换只替换选区内匹配，范围可切回全文', async () => {
    const { w, contentRef } = mountControlled('foo foo foo', 'request', { view: 'raw', editable: true })
    const ta = w.get('[data-testid="g-http-editor"]').element as HTMLTextAreaElement
    ta.focus()
    ta.setSelectionRange(4, 11) // 第 2、3 个 foo 范围 4..11？实际 'foo foo foo' 第二、三个为 4..7 与 8..11
    const scopeBtn = w.get('[data-testid="replace-scope"]')
    await scopeBtn.trigger('click')
    expect(scopeBtn.attributes('aria-pressed')).toBe('true')
    await replaceAllWith(w, 'foo', 'bar')
    expect(contentRef()).toBe('foo bar bar')

    await scopeBtn.trigger('click')
    expect(scopeBtn.attributes('aria-pressed')).toBe('false')
    ta.setSelectionRange(0, 0)
    await replaceAllWith(w, 'foo', 'z')
    expect(contentRef()).toBe('z bar bar')
    w.unmount()
  })

  it('响应报文替换 emit update:response 并更新响应内容', async () => {
    const { w, contentRef } = mountControlled('HTTP/1.1 200 OK\r\n\r\ntoken token', 'response', { view: 'raw', editable: true })
    await replaceAllWith(w, 'token', '***')
    expect(contentRef()).toBe('HTTP/1.1 200 OK\r\n\r\n*** ***')
    w.unmount()
  })
})

describe('GHttpMessageViewer Pretty 视图 Header/Body 与时间/低价值头', () => {
  const DATE_LINE = 'Date: Wed, 23 Dec 2026 14:00:00 GMT'
  const MSG = [
    'HTTP/1.1 200 OK',
    'Content-Type: application/json',
    'Connection: keep-alive',
    'Sec-Fetch-Site: cross-site',
    'X-Custom: 1',
    'Cookie: sid=abc',
    DATE_LINE,
    '',
    '{"a":{"b":1},"list":[1,2,3]}'
  ].join('\r\n')

  function mountPretty(headerViewOptions?: Record<string, unknown>) {
    return mount(GHttpMessageViewer, {
      global,
      props: {
        panels: 'response',
        view: 'pretty',
        responseView: 'pretty',
        editable: false,
        response: { content: MSG, contentType: 'application/json' },
        headerViewOptions
      },
      attachTo: document.body
    })
  }

  function rows(w: ReturnType<typeof mount>): string[] {
    return w.findAll('[data-testid="g-http-pretty-view"] .g-http-view__row .g-http-view__line').map(r => r.text())
  }

  it('Header/Body 整体伸展收缩默认均伸展，可分别切换且互不影响数据本身', async () => {
    const w = mountPretty()
    expect(w.get('[data-testid="toggle-header-section"]').attributes('aria-expanded')).toBe('true')
    expect(w.get('[data-testid="toggle-body-section"]').attributes('aria-expanded')).toBe('true')
    const all = rows(w)
    expect(all.some(t => t.includes(DATE_LINE))).toBe(true)
    expect(all.some(t => t.includes('"b": 1'))).toBe(true)

    await w.get('[data-testid="toggle-header-section"]').trigger('click')
    const hCollapsed = rows(w)
    expect(hCollapsed[0]).toContain('HTTP/1.1 200 OK')
    expect(hCollapsed.some(t => t.includes('Content-Type:'))).toBe(false)
    expect(hCollapsed.some(t => t.includes('"b": 1'))).toBe(true)
    expect(w.emitted('update:response')).toBeUndefined()

    await w.get('[data-testid="toggle-body-section"]').trigger('click')
    const bothCollapsed = rows(w)
    expect(bothCollapsed.length).toBe(1)
    await w.get('[data-testid="toggle-body-section"]').trigger('click')
    expect(rows(w).length).toBe(hCollapsed.length)

    await w.get('[data-testid="toggle-header-section"]').trigger('click')
    expect(rows(w).length).toBe(all.length)
    w.unmount()
  })

  it('低价值头隐藏/展示切换默认关，显示隐藏条数，不影响关键头', async () => {
    const w = mountPretty()
    expect(rows(w).some(t => t.includes('Connection:'))).toBe(true)
    expect(w.find('[data-testid="hidden-header-count"]').exists()).toBe(false)

    await w.get('[data-testid="toggle-noise-headers"]').trigger('click')
    const hiddenRows = rows(w)
    expect(hiddenRows.some(t => t.includes('Connection:'))).toBe(false)
    expect(hiddenRows.some(t => t.includes('Sec-Fetch-Site:'))).toBe(false)
    expect(hiddenRows.some(t => t.includes('Content-Type:'))).toBe(true)
    expect(hiddenRows.some(t => t.includes('Cookie:'))).toBe(true)
    expect(hiddenRows.some(t => t.includes('X-Custom:'))).toBe(true)
    expect(w.get('[data-testid="hidden-header-count"]').text()).toContain('2')
    expect(w.emitted('update:response')).toBeUndefined()

    await w.get('[data-testid="toggle-noise-headers"]').trigger('click')
    expect(rows(w).length).toBe(hiddenRows.length + 2)
    w.unmount()
  })

  it('headerViewOptions 追加自动去重与覆盖默认列表生效', async () => {
    const appended = mountPretty({ extraNoiseHeaders: ['X-Custom', 'x-custom', 'CONNECTION'] })
    await appended.get('[data-testid="toggle-noise-headers"]').trigger('click')
    expect(appended.get('[data-testid="hidden-header-count"]').text()).toContain('3')
    expect(rows(appended).some(t => t.includes('X-Custom:'))).toBe(false)
    appended.unmount()

    const overridden = mountPretty({ defaultNoiseHeaders: ['X-Custom'], extraNoiseHeaders: ['Connection'] })
    await overridden.get('[data-testid="toggle-noise-headers"]').trigger('click')
    const texts = rows(overridden)
    expect(texts.some(t => t.includes('X-Custom:'))).toBe(false)
    expect(texts.some(t => t.includes('Connection:'))).toBe(false)
    expect(texts.some(t => t.includes('Sec-Fetch-Site:'))).toBe(true)
    expect(overridden.get('[data-testid="hidden-header-count"]').text()).toContain('2')
    overridden.unmount()
  })

  it('Header 时间本地化默认关、只改 pretty 显示、可配格式、可切回原始，raw 与数据始终原样', async () => {
    const w = mountPretty()
    expect(w.get('[data-testid="toggle-date-localize"]').attributes('aria-pressed')).toBe('false')
    expect(rows(w).some(t => t.includes(DATE_LINE))).toBe(true)
    expect(w.find('[data-testid="date-format-input"]').exists()).toBe(false)

    await w.get('[data-testid="toggle-date-localize"]').trigger('click')
    const d = new Date(Date.parse('Wed, 23 Dec 2026 14:00:00 GMT'))
    const expected = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.0000`
    const localized = rows(w).find(t => t.startsWith('Date:'))
    expect(localized).toBe(`Date: ${expected}`)
    expect((w.get('[data-testid="date-format-input"]').element as HTMLInputElement).value).toBe('YYYY-MM-DD HH:mm:ss.SSSS')

    await w.get('[data-testid="date-format-input"]').setValue('YYYY/MM/DD HH:mm')
    const shortFmt = `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`
    expect(rows(w).find(t => t.startsWith('Date:'))).toBe(`Date: ${shortFmt}`)

    // 切回原始显示
    await w.get('[data-testid="toggle-date-localize"]').trigger('click')
    expect(rows(w).some(t => t.includes(DATE_LINE))).toBe(true)
    expect(w.emitted('update:response')).toBeUndefined()

    // raw 视图始终显示原始 Date
    const wRaw = mount(GHttpMessageViewer, {
      global,
      props: { panels: 'response', view: 'raw', responseView: 'raw', editable: false, response: { content: MSG } },
      attachTo: document.body
    })
    expect(wRaw.text()).toContain(DATE_LINE)
    wRaw.unmount()
    w.unmount()
  })

  it('追加低价值头或改 dateFormat prop 不重置用户已切换的隐藏/本地化开关', async () => {
    const w = mountPretty({ extraNoiseHeaders: ['X-Custom'] })
    await w.get('[data-testid="toggle-noise-headers"]').trigger('click')
    await w.get('[data-testid="toggle-date-localize"]').trigger('click')
    expect(rows(w).some(t => t.includes('X-Custom:'))).toBe(false)

    await w.setProps({ headerViewOptions: { extraNoiseHeaders: ['X-Custom', 'Cookie'] } })
    expect(rows(w).some(t => t.includes('X-Custom:'))).toBe(false)
    expect(rows(w).some(t => t.includes('Cookie:'))).toBe(false)
    expect(w.get('[data-testid="toggle-date-localize"]').attributes('aria-pressed')).toBe('true')

    await w.setProps({ headerViewOptions: { extraNoiseHeaders: ['X-Custom', 'Cookie'], dateFormat: 'YYYY/MM/DD HH:mm' } })
    expect(w.get('[data-testid="toggle-noise-headers"]').attributes('data-testid')).toBe('toggle-noise-headers')
    expect(w.get('[data-testid="toggle-date-localize"]').attributes('aria-pressed')).toBe('true')
    expect(rows(w).find(t => t.startsWith('Date:'))).toMatch(/^Date: \d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/)
    w.unmount()
  })
})
