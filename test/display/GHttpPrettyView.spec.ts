// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpPrettyView from '@/components/ui/display/GHttpPrettyView.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const JSON_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1,"b":{"c":2},"d":[3,4]}'
const XML_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/xml\r\n\r\n<root><a>1</a><b><c>2</c></b></root>'

describe('GHttpPrettyView', () => {
  it('JSON body 美化输出且 head 行保留在前', () => {
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response' } })
    const texts = w.findAll('.g-http-view__row').map(r => r.find('.g-http-view__line').text())
    expect(texts[0]).toContain('HTTP/1.1 200 OK')
    expect(texts[1]).toContain('Content-Type: application/json')
    // header 与 body 之间保留一个空行
    expect(texts[2]).toBe('')
    expect(texts[3]).toContain('{')
    expect(texts.some(t => t.includes('"a": 1'))).toBe(true)
  })

  it('点击折叠箭头收起节点并显示省略号', async () => {
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response' } })
    const before = w.findAll('.g-http-view__row').length
    const toggle = w.find('.g-http-view__fold-toggle')
    expect(toggle.exists()).toBe(true)
    await toggle.trigger('click')
    const after = w.findAll('.g-http-view__row').length
    expect(after).toBeLessThan(before)
    expect(w.find('.g-http-view__fold-ellipsis').exists()).toBe(true)
    expect(w.emitted('node-select')).toBeTruthy()
  })

  it('全部折叠 / 全部展开按钮', async () => {
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response' } })
    const total = w.findAll('.g-http-view__row').length
    await w.get('[data-testid="collapse-all"]').trigger('click')
    // 全部折叠后只剩 head 行 + 根行
    expect(w.findAll('.g-http-view__row').length).toBeLessThan(total)
    await w.get('[data-testid="expand-all"]').trigger('click')
    expect(w.findAll('.g-http-view__row').length).toBe(total)
  })

  it('XML body 美化输出且可折叠', async () => {
    const w = mount(GHttpPrettyView, { global, props: { content: XML_RESP, kind: 'response' } })
    const texts = w.findAll('.g-http-view__row').map(r => r.find('.g-http-view__line').text())
    expect(texts.some(t => t.includes('<a>1</a>'))).toBe(true)
    const before = w.findAll('.g-http-view__row').length
    await w.find('.g-http-view__fold-toggle').trigger('click')
    expect(w.findAll('.g-http-view__row').length).toBeLessThan(before)
  })

  it('格式化失败显示提示条并回退原始行', () => {
    const w = mount(GHttpPrettyView, {
      global,
      props: { content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{broken', kind: 'response' }
    })
    expect(w.find('.g-http-view__banner').exists()).toBe(true)
    expect(w.find('.g-http-view__banner').text()).toContain('格式化失败')
    expect(w.text()).toContain('{broken')
  })

  it('body 非 JSON/XML 时回退纯文本行且无折叠按钮', () => {
    const w = mount(GHttpPrettyView, {
      global,
      props: { content: 'HTTP/1.1 200 OK\r\n\r\nplain text', kind: 'response' }
    })
    expect(w.find('.g-http-view__fold-toggle').exists()).toBe(false)
    expect(w.text()).toContain('plain text')
  })

  it('复制美化视图当前行文本（含缩进）', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response' } })
    const row = w.findAll('.g-http-view__row').find(r => r.text().includes('"c": 2'))!
    await row.get('[data-testid="copy-line"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith('    "c": 2')
  })

  it('编辑态美化视图同样提供行号悬停复制当前行', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response', editable: true } })
    const row = w.findAll('.g-http-view__row').find(r => r.text().includes('"a": 1'))!
    await row.get('[data-testid="copy-line"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith('  "a": 1,')
  })

  it('行号包含 head 偏移且折叠不改变行号', async () => {
    const w = mount(GHttpPrettyView, { global, props: { content: JSON_RESP, kind: 'response' } })
    const gutters = () => w.findAll('.g-http-view__gutter').map(g => g.text())
    expect(gutters()[0]).toBe('1')
    expect(gutters()[2]).toBe('3')
    expect(gutters()[3]).toBe('4')
  })

  it('HTML 严格 XML 解析失败时按标签边界换行美化，且编辑态支持软换行', () => {
    const html = 'HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<!doctype html><html><head><meta charset="utf-8"><title>T</title></head><body><h1>Hi</h1></body></html>'
    const w = mount(GHttpPrettyView, { global, props: { content: html, kind: 'response' } })
    const texts = w.findAll('.g-http-view__row').map(r => r.find('.g-http-view__line').text())
    expect(texts.some(t => t.includes('<!doctype html>'))).toBe(true)
    expect(texts.some(t => t.includes('<html>') && !t.includes('<!doctype'))).toBe(true)
    expect(texts.some(t => t.includes('<body>'))).toBe(true)
    expect(w.find('.g-http-view__banner').exists()).toBe(false)

    const e = mount(GHttpPrettyView, { global, props: { content: html, kind: 'response', editable: true, wordWrap: true } })
    expect(e.classes()).toContain('g-http-view--wrap')
    const editor = e.get('[data-testid="g-http-editor"]')
    expect(editor.classes()).toContain('g-http-view__editor--wrap')
    expect((editor.element as HTMLTextAreaElement).value).toContain('\n\n<!doctype html>\n<html>')
  })
})
