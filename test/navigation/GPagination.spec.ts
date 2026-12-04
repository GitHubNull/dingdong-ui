// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GPagination from '@/components/ui/navigation/GPagination.vue'
import GSelect from '@/components/ui/basic/GSelect.vue'
import GInput from '@/components/ui/basic/GInput.vue'
import { i18n } from '@/i18n'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const make = (props: Record<string, unknown> = {}, slots = {}) => mount(GPagination, {
  props: { total: 100, ...props }, slots, global: { plugins: [i18n] }
})
const active = (w: ReturnType<typeof make>) => w.get('[aria-current="page"]').text()

describe('GPagination all public API', () => {
  it('非受控前后翻页，size变更仅一次change；受控接受回写静默', async () => {
    const w = make({ showSizeChanger: true })
    await w.get('.g-pagination__button--next').trigger('click')
    expect(active(w)).toBe('2')
    await w.get('.g-pagination__button--prev').trigger('click')
    expect(active(w)).toBe('1')
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.vm.$nextTick()
    expect(w.emitted('change')).toEqual([[2, 10], [1, 10], [1, 20]])
    expect(w.emitted('page-size-change')).toEqual([[20]])
    expect(w.emitted('update:pageSize')).toEqual([[20]])
    await w.setProps({ current: 3, pageSize: 10 })
    expect(active(w)).toBe('3')
    expect(w.emitted('change')).toHaveLength(3)
  })

  it('页码窗口无重复首页/末页，buffer/first-last开关可动态变更', async () => {
    const w = make({ total: 100, current: 8 })
    const labels = w.findAll('.g-pagination__button--page').map(b => b.text())
    expect(labels).toEqual(['1', '6', '7', '8', '9', '10'])
    expect(new Set(labels).size).toBe(labels.length)
    await w.setProps({ current: 3, pageBufferSize: 1, showFirstLast: false })
    expect(w.findAll('.g-pagination__button--page').map(b => b.text())).toEqual(['2', '3', '4'])
  })

  it('边界归一化、非法size无事件，跳页拒绝小数/越界而非parseInt截断', async () => {
    const w = make({ current: 999, pageSize: 0, showSizeChanger: true, showQuickJumper: true })
    expect(active(w)).toBe('10')
    w.getComponent(GSelect).vm.$emit('update:modelValue', 0)
    w.getComponent(GSelect).vm.$emit('update:modelValue', NaN)
    const input = w.get('input')
    for (const value of ['2.5', '0', '999', '']) {
      await input.setValue(value)
      await input.trigger('keyup.enter')
    }
    expect(w.emitted('change')).toBeUndefined()
    await input.setValue('4')
    await input.trigger('keyup.enter')
    await input.trigger('blur')
    expect(w.emitted('change')).toEqual([[4, 10]])
  })

  it('所有显示开关、文案、size、simple、total slot及attrs透传', () => {
    const w = make({ showTotal: true, showSizeChanger: true, showQuickJumper: true, showPrevNext: true,
      simple: true, size: 'large', prevText: 'Back', nextText: 'Forward', pageSizeOptions: [5, 15],
      class: 'consumer', style: 'gap: 3px' }, { total: ({ total, range }: any) => `${total}:${range}` })
    expect(w.get('.g-pagination__total').text()).toBe('100:1,10')
    expect(w.get('.g-pagination__button--prev').text()).toBe('Back')
    expect(w.get('.g-pagination__button--next').text()).toBe('Forward')
    expect(w.getComponent(GSelect).props('options')).toHaveLength(2)
    expect(w.find('.g-pagination__jumper').exists()).toBe(true)
    expect(w.classes()).toEqual(expect.arrayContaining(['consumer', 'g-pagination--large', 'g-pagination--simple']))
    expect((w.element as HTMLElement).style.gap).toBe('3px')
  })

  it.each([['xxs', 4, 24], ['xs', 6, 28], ['sm', 8, 32], ['md', 12, 36], ['lg', 16, 40], ['xl', 20, 44], ['xxl', 24, 48]])(
    '%s 是实际density prop，按钮padding/最小高度及控制区gap消费token', async (density, px, height) => {
      const w = make({ density, size: 'small' })
      expect(w.props('density' as never)).toBe(density)
      const style = (w.element as HTMLElement).style
      expect(style.getPropertyValue('--g-pagination-density-px')).toBe(`${px}px`)
      expect(style.getPropertyValue('--g-pagination-density-min-height')).toBe(`${height}px`)
      expect(w.classes()).toContain('g-pagination--small')
      const css = readFileSync(resolve(process.cwd(), 'src/components/ui/navigation/GPagination.styles.css'), 'utf8')
      expect(css).toMatch(/padding[^;]*var\(--g-pagination-density-py[^;]*var\(--g-pagination-density-px/)
      expect(css).toMatch(/min-height[^;]*var\(--g-pagination-density-min-height/)
      expect(css).toMatch(/gap[^;]*var\(--g-pagination-density-gap/)
      expect(css).not.toMatch(/font-size[^;]*density/)
      await w.setProps({ density: undefined } as any)
      expect(style.getPropertyValue('--g-pagination-density-px')).toBe('initial')
    }
  )
})

describe('GPagination regression', () => {
  it('空集改 pageSize 仍为第1页，范围为 [0,0]', async () => {
    const w = make({ total: 0, showSizeChanger: true, showTotal: true }, {
      total: ({ range }: any) => range.join(',')
    })
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.vm.$nextTick()
    expect(w.emitted('change')).toEqual([[1, 20]])
    expect(active(w)).toBe('1')
    expect(w.get('.g-pagination__total').text()).toBe('0,0')
  })

  it('传 current/pageSize 时拒绝回写不改变显示或后续请求基准', async () => {
    const w = make({ current: 1, pageSize: 10, showSizeChanger: true })
    await w.get('.g-pagination__button--next').trigger('click')
    expect(active(w)).toBe('1')
    await w.get('.g-pagination__button--next').trigger('click')
    expect(w.emitted('change')).toEqual([[2, 10], [2, 10]])
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.vm.$nextTick()
    expect(w.getComponent(GSelect).props('modelValue')).toBe(10)
  })

  it('disabled 同时禁用原生按钮、下拉、跳页和 size 事件路径', async () => {
    const w = make({ disabled: true, showSizeChanger: true, showQuickJumper: true })
    expect(w.findAll('button').every(b => b.attributes('disabled') !== undefined)).toBe(true)
    expect(w.getComponent(GSelect).props('disabled')).toBe(true)
    expect(w.getComponent(GInput).props('disabled')).toBe(true)
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.get('.g-pagination__button--next').trigger('click')
    expect(w.emitted('change')).toBeUndefined()
  })

  it('外部 total 缩减夹紧页码且不 emit，空集范围不反转', async () => {
    const w = make({ current: 8, showTotal: true }, { total: ({ range }: any) => range.join(',') })
    await w.setProps({ total: 12 })
    expect(active(w)).toBe('2')
    expect(w.get('.g-pagination__total').text()).toBe('11,12')
    await w.setProps({ total: 0 })
    expect(active(w)).toBe('1')
    expect(w.get('.g-pagination__total').text()).toBe('0,0')
    expect(w.emitted('change')).toBeUndefined()
  })
})
