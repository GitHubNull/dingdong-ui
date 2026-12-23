// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GPaginator from '@/components/ui/navigation/GPaginator.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountPaginator(props: Record<string, unknown> = {}) {
  return mount(GPaginator, {
    props: { totalRecords: 100, rows: 10, ...props },
    global: { plugins: [i18n] }
  })
}

describe('GPaginator', () => {
  it('默认模板渲染链接 + 每页条数下拉，不含页码报告（对齐 PrimeVue v5）', () => {
    const wrapper = mountPaginator({ rowsPerPageOptions: [10, 20, 50] })
    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.find('.g-paginator__button--first').exists()).toBe(true)
    expect(wrapper.find('.g-paginator__button--prev').exists()).toBe(true)
    expect(wrapper.findAll('.g-paginator__button--page')).toHaveLength(5)
    expect(wrapper.find('.g-paginator__button--next').exists()).toBe(true)
    expect(wrapper.find('.g-paginator__button--last').exists()).toBe(true)
    expect(wrapper.find('.g-paginator__report').exists()).toBe(false)
    expect(wrapper.find('.g-paginator__rows').exists()).toBe(true)
    // 前后翻页图标对齐 PrimeVue：单 chevron（AngleLeft/Right），与首尾双 chevron 同风格单色
    expect(wrapper.find('.g-paginator__button--prev svg path').attributes('d')).toBe('M15 6l-6 6 6 6')
    expect(wrapper.find('.g-paginator__button--next svg path').attributes('d')).toBe('M9 6l6 6-6 6')
  })

  it('显式 template 启用 CurrentPageReport 后切换 locale 报告跟随重算', async () => {
    // 实现直读 messages 消息表 + locale.value（tm 在 ESM 构建下的响应性存疑，见 RESULT 4.6），
    // 此用例锁定「切语言后报告跟随、数值保留」的行为口径。
    const wrapper = mountPaginator({ template: 'CurrentPageReport RowsPerPageDropdown' })
    expect(wrapper.find('.g-paginator__report').text()).toBe('第 1 - 10 条，共 100 条')
    i18n.global.locale.value = 'en-US'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.g-paginator__report').text()).toBe('Showing 1 to 10 of 100 entries')
    i18n.global.locale.value = 'zh-CN'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.g-paginator__report').text()).toBe('第 1 - 10 条，共 100 条')
  })

  it('首页时 first/prev 禁用，当前页标记 aria-current', () => {
    const wrapper = mountPaginator()
    expect(wrapper.find('.g-paginator__button--first').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.g-paginator__button--prev').attributes('disabled')).toBeDefined()
    const active = wrapper.find('.g-paginator__button--active')
    expect(active.text()).toBe('1')
    expect(active.attributes('aria-current')).toBe('page')
  })

  it('点击页码发出 update:first 与 page 事件', async () => {
    const wrapper = mountPaginator()
    const pages = wrapper.findAll('.g-paginator__button--page')
    await pages[2].trigger('click')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([20])
    const pageEvent = wrapper.emitted('page')?.[0]?.[0] as any
    expect(pageEvent).toMatchObject({ first: 20, rows: 10, page: 2, pageCount: 10 })
  })

  it('next/last 翻页并钳制在末页', async () => {
    const wrapper = mountPaginator({ first: 80 })
    await wrapper.find('.g-paginator__button--next').trigger('click')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([90])
    await wrapper.find('.g-paginator__button--next').trigger('click')
    expect(wrapper.emitted('update:first')).toHaveLength(1)
    expect(wrapper.find('.g-paginator__button--next').attributes('disabled')).toBeDefined()
  })

  it('template 字符串控制渲染 token', () => {
    const wrapper = mountPaginator({ template: 'PrevPageLink NextPageLink CurrentPageReport' })
    expect(wrapper.find('.g-paginator__button--first').exists()).toBe(false)
    expect(wrapper.find('.g-paginator__pages').exists()).toBe(false)
    expect(wrapper.find('.g-paginator__report').exists()).toBe(true)
  })

  it('CurrentPageReport 替换占位符', () => {
    const wrapper = mountPaginator({
      template: 'CurrentPageReport',
      first: 10,
      currentPageReportTemplate: '{first}-{last} of {totalRecords} ({currentPage}/{totalPages})'
    })
    expect(wrapper.find('.g-paginator__report').text()).toBe('11-20 of 100 (2/10)')
  })

  it('RowsPerPageDropdown 切换每页行数并回到第一页', async () => {
    const wrapper = mountPaginator({ rowsPerPageOptions: [10, 20, 50], first: 50, template: 'RowsPerPageDropdown' })
    const trigger = wrapper.find('.g-select')
    expect(trigger.exists()).toBe(true)
    // aria-label 经 GSelect ariaLabel prop 透传到 combobox 触发器（Lighthouse select-name 回归）
    expect(trigger.attributes('aria-label')).toBeTruthy()
    await trigger.trigger('click')
    const items = Array.from(document.body.querySelectorAll<HTMLElement>('.g-select__option'))
    expect(items.map(item => item.textContent?.trim())).toEqual(['10', '20', '50'])
    items[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:rows')?.[0]).toEqual([20])
    expect(wrapper.emitted('update:first')?.[0]).toEqual([0])
    const pageEvent = wrapper.emitted('page')?.[0]?.[0] as any
    expect(pageEvent).toMatchObject({ first: 0, rows: 20, page: 0, pageCount: 5 })
    wrapper.unmount()
  })

  it('JumpToPageInput 回车跳页', async () => {
    const wrapper = mountPaginator({ template: 'JumpToPageInput' })
    const input = wrapper.find('input')
    await input.setValue('3')
    await input.trigger('keyup.enter')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([20])
  })

  it('alwaysShow=false 且只有一页时不渲染', () => {
    const wrapper = mountPaginator({ totalRecords: 5, alwaysShow: false })
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('外部 first 变化同步内部状态', async () => {
    const wrapper = mountPaginator({ first: 0 })
    await wrapper.setProps({ first: 40 })
    expect(wrapper.find('.g-paginator__button--active').text()).toBe('5')
  })
})
