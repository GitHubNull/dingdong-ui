// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GSplitter from '@/components/ui/layout/GSplitter.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
afterEach(() => { localStorage.clear(); document.body.style.userSelect = ''; vi.restoreAllMocks() })

describe('GSplitter 契约', () => {
  it('拖拽约束接受 maxSize=0、窄容器不越界、卸载恢复选中文本样式', async () => {
    document.body.style.userSelect = 'text'
    const wrapper = mount(GSplitter, { props: { minSize: 0, maxSize: 0, persistent: true } })
    const rect = vi.spyOn(wrapper.element, 'getBoundingClientRect').mockReturnValue({ width: 200, height: 100, left: 0, top: 0 } as DOMRect)
    await wrapper.find('.g-splitter__resizer').trigger('mousedown')
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }))
    expect(wrapper.emitted('resize')?.[0]).toEqual([0])
    expect(localStorage.getItem('gsplitter-split')).toBe('0')
    await wrapper.setProps({ minSize: 100, maxSize: undefined })
    rect.mockReturnValue({ width: 50, height: 50, left: 0, top: 0 } as DOMRect)
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 40 }))
    expect(wrapper.emitted('resize')?.[1]).toEqual([50])
    wrapper.unmount()
    expect(document.body.style.userSelect).toBe('text')
  })
  it('responsive 在小屏收起第一面板并响应开关与断点更新', async () => {
    const wrapper = mount(GSplitter, { props: { responsive: true, breakpoint: 2000, split: 35 } })
    await wrapper.vm.$nextTick()
    expect((wrapper.find('.g-splitter__panel').element as HTMLElement).style.display).toBe('none')
    expect(wrapper.findAll('.g-splitter__panel')[1].attributes('style')).toContain('width: 100%')
    await wrapper.setProps({ responsive: false })
    expect((wrapper.find('.g-splitter__panel').element as HTMLElement).style.display).not.toBe('none')
    await wrapper.setProps({ responsive: true, breakpoint: 1 })
    expect(wrapper.findAll('.g-splitter__panel')[1].attributes('style')).toContain('width: 65%')
    wrapper.unmount()
  })
  it('持久化拒绝损坏数据并在键名变化时重新读取', async () => {
    localStorage.setItem('broken', 'not-a-number')
    localStorage.setItem('valid', '65')
    const wrapper = mount(GSplitter, { props: { persistent: true, persistentKey: 'broken', split: 40 } })
    await wrapper.vm.$nextTick()
    await wrapper.find('.g-splitter__resizer').trigger('mousedown')
    document.dispatchEvent(new MouseEvent('mouseup'))
    expect(wrapper.emitted('resize-end')?.[0]).toEqual([40])
    expect(wrapper.find('.g-splitter__panel').attributes('style')).toContain('width: 40%')
    await wrapper.setProps({ persistentKey: 'valid' })
    expect(wrapper.find('.g-splitter__panel').attributes('style')).toContain('width: 65%')
    wrapper.unmount()
  })
  it('外部 split 更新反映到两个面板且不重复发事件', async () => {
    const wrapper = mount(GSplitter, { props: { split: 30 }, slots: { first: '一', second: '二' } })
    expect(wrapper.findAll('.g-splitter__panel').map(p => p.text())).toEqual(['一', '二'])
    await wrapper.setProps({ split: 70 })
    expect(wrapper.find('.g-splitter__panel').attributes('style')).toContain('width: 70%')
    await wrapper.setProps({ layout: 'vertical' })
    expect(wrapper.find('.g-splitter__panel').attributes('style')).toContain('height: 70%')
    expect(wrapper.emitted('update:split')).toBeUndefined()
    wrapper.unmount()
  })
})
