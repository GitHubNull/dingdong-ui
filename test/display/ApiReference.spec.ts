import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import ApiReference from '../../showcase/src/components/ApiReference.vue'
import { componentApiSection } from '../../showcase/src/registry/apiDocs'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function render(markdown: string) {
  return mount(ApiReference, { props: { markdown } })
}

describe('Showcase API 文档排版', () => {
  it('保持子节层次，并解析标题内的代码', () => {
    const w = render('### 搜索替换\n\n#### `scope` 范围\n\n仅修改选区。')
    expect(w.findAll('h4').map(el => el.text())).toEqual(['搜索替换'])
    expect(w.get('h5 code').text()).toBe('scope')
    expect(w.get('p').text()).toBe('仅修改选区。')
    w.unmount()
  })

  it('有序步骤各占一项，不合并成段落', () => {
    const w = render('1. 输入关键词。\n2. 选择全文或选区。\n3. 点击替换。\n\n下一主题。')
    expect(w.findAll('ol > li').map(li => li.text())).toEqual(['输入关键词。', '选择全文或选区。', '点击替换。'])
    expect(w.get('p').text()).toBe('下一主题。')
    w.unmount()
  })

  it('嵌套列表不拼到父项，保留续行和后续步骤', () => {
    const w = render('3. 选择对象。\n   补充说明。\n   - 拖动移动。\n   - 控制点缩放。\n     1. 按住控制点。\n     2. 松开提交。\n4. 保存结果。')
    expect(w.get('ol').attributes('start')).toBe('3')
    expect(w.findAll('ol > li')).toHaveLength(4)
    expect(w.get('ol > li').text()).toContain('选择对象。 补充说明。')
    expect(w.findAll('ol > li > ul > li')).toHaveLength(2)
    expect(w.findAll('ul > li > ol > li').map(li => li.text())).toEqual(['按住控制点。', '松开提交。'])
    expect(w.findAll('ol > li')[3].text()).toBe('保存结果。')
    w.unmount()
  })

  it('表格保留转义管道和表头语义，代码块不被当成列表', () => {
    const w = render('| 参数 | 类型 |\n| --- | --- |\n| `scope` | `all \\| selection` |\n\n```ts\n- not a list\n1. not a step\n```')
    expect(w.get('th').attributes('scope')).toBe('col')
    expect(w.findAll('tbody td').map(td => td.text())).toEqual(['scope', 'all | selection'])
    expect(w.get('pre code').text()).toBe('- not a list\n1. not a step')
    expect(w.findAll('ul, ol')).toHaveLength(0)
    w.unmount()
  })

  it('文字、强调、引用和长标识完整呈现，不执行 HTML', () => {
    const w = render('> **注意**：只改变显示。\n\n`a-very-long-identifier-without-spaces` <script>bad()</script>')
    expect(w.get('blockquote strong').text()).toBe('注意')
    expect(w.get('p code').text()).toBe('a-very-long-identifier-without-spaces')
    expect(w.text()).toContain('<script>bad()</script>')
    expect(w.find('script').exists()).toBe(false)
    w.unmount()
  })

  it.each(['GHttpMessageViewer', 'GScreenshotAnnotator', 'GBinaryEditor', 'GCodeEditor', 'GDataTable', 'GPaginator'])('%s 重排后仍能抽取完整 API', name => {
    const markdown = componentApiSection(name)
    expect(markdown).toBeTruthy()
    const w = render(markdown!)
    expect(w.find('table').exists()).toBe(true)
    expect(w.find('p, ul, ol').exists()).toBe(true)
    expect(w.text()).not.toContain('#### ')
    expect(w.text()).not.toContain('1. 方形框')
    w.unmount()
  })

  it('报文功能与原有按钮、事件契约未因重排丢失', () => {
    const text = componentApiSection('GHttpMessageViewer')!
    for (const value of ['replace-scope', 'replace-prev', 'replace-next', 'replace-current', 'replace-all-btn', 'HttpReplaceRequest', 'lastReplaceCount', 'toggle-header-section', 'toggle-body-section', 'toggle-noise-headers', 'hidden-header-count', 'toggle-date-localize', 'date-format-input', 'screenshot-scope-', 'captureScreenshot']) {
      expect(text).toContain(value)
    }
  })
})
