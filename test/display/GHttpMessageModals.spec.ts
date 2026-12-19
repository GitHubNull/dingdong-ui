// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpCodecResultModal from '@/components/ui/display/GHttpCodecResultModal.vue'
import GHttpPathFilterModal from '@/components/ui/display/GHttpPathFilterModal.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

describe('GHttpCodecResultModal', () => {
  it('显示结果与类型标签，点击复制', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(GHttpCodecResultModal, {
      global,
      props: { modelValue: true, label: 'Base64 编码', result: 'aGVsbG8=' },
      attachTo: document.body
    })
    expect(document.body.textContent).toContain('aGVsbG8=')
    expect(document.body.textContent).toContain('Base64 编码')
    const copyBtn = document.querySelector('[data-testid="codec-copy"]') as HTMLButtonElement
    copyBtn.click()
    await w.vm.$nextTick()
    expect(writeText).toHaveBeenCalledWith('aGVsbG8=')
    w.unmount()
  })

  it('换行符开关渲染 ↵ 标记；错误提示展示', async () => {
    const w = mount(GHttpCodecResultModal, {
      global,
      props: { modelValue: true, label: 'Hex', result: 'l1\nl2' },
      attachTo: document.body
    })
    const toggle = document.querySelector('[data-testid="codec-whitespace"]') as HTMLInputElement
    toggle.click()
    await w.vm.$nextTick()
    expect(document.body.textContent).toContain('↵')
    w.unmount()
    const err = mount(GHttpCodecResultModal, {
      global,
      props: { modelValue: true, label: 'Hex', result: '', error: '非法输入' },
      attachTo: document.body
    })
    expect(document.body.textContent).toContain('非法输入')
    err.unmount()
  })
})

describe('GHttpPathFilterModal', () => {
  const JSON_BODY = '{"store":{"book":[{"title":"A","price":8},{"title":"B","price":12}]}}'
  const XML_BODY = '<store><book><title>A</title></book><book><title>B</title></book></store>'

  it('JSONPath 实时求值并展示格式化结果', async () => {
    const w = mount(GHttpPathFilterModal, {
      global,
      props: { modelValue: true, lang: 'json', body: JSON_BODY, initialExpression: '$.store.book[*].title' },
      attachTo: document.body
    })
    await w.vm.$nextTick()
    const result = document.querySelector('[data-testid="path-result"]')!
    expect(result.textContent).toContain('A')
    expect(result.textContent).toContain('B')
    w.unmount()
  })

  it('XPath 求值并序列化 XML 节点', async () => {
    const w = mount(GHttpPathFilterModal, {
      global,
      props: { modelValue: true, lang: 'xml', body: XML_BODY, initialExpression: '/store/book/title' },
      attachTo: document.body
    })
    await w.vm.$nextTick()
    const result = document.querySelector('[data-testid="path-result"]')!
    expect(result.textContent).toContain('<title>A</title>')
    w.unmount()
  })

  it('表达式编辑后实时更新；非法表达式显示错误', async () => {
    const w = mount(GHttpPathFilterModal, {
      global,
      props: { modelValue: true, lang: 'json', body: JSON_BODY, initialExpression: '$.store' },
      attachTo: document.body
    })
    const input = document.querySelector('[data-testid="path-expression"]') as HTMLInputElement
    expect(input.value).toBe('$.store')
    input.value = '$.store.book[0]'
    input.dispatchEvent(new Event('input'))
    await w.vm.$nextTick()
    expect(document.querySelector('[data-testid="path-result"]')!.textContent).toContain('"title": "A"')
    input.value = '$.store['
    input.dispatchEvent(new Event('input'))
    await w.vm.$nextTick()
    expect(document.querySelector('[data-testid="path-error"]')!.textContent).toContain('表达式错误')
    w.unmount()
  })

  it('无匹配显示空提示', async () => {
    const w = mount(GHttpPathFilterModal, {
      global,
      props: { modelValue: true, lang: 'json', body: JSON_BODY, initialExpression: '$.missing' },
      attachTo: document.body
    })
    await w.vm.$nextTick()
    expect(document.querySelector('[data-testid="path-empty"]')!.textContent).toContain('无匹配结果')
    w.unmount()
  })
})
