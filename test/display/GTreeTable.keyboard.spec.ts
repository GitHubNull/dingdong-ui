// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { i18n } from '@/i18n'
import type { TreeNode } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function makeNodes(): TreeNode[] {
  return [
    {
      key: '0',
      name: 'Documents',
      size: '100kb',
      children: [
        { key: '0-0', name: 'Resume', size: '10kb' },
        { key: '0-1', name: 'Cover Letter', size: '5kb' }
      ]
    },
    {
      key: '1',
      name: 'Pictures',
      size: '200kb',
      children: [{ key: '1-0', name: 'Vacation', size: '150kb' }]
    },
    { key: '2', name: 'Archive', size: '1kb' }
  ]
}

function mountTable(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GTreeTable, {
    props: { value: makeNodes(), dataKey: 'key', ...props },
    slots: {
      default: () => [
        h(GColumn, { field: 'name', header: 'Name', sortable: true }),
        h(GColumn, { field: 'size', header: 'Size' })
      ],
      ...slots
    },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

async function settle(): Promise<void> {
  await nextTick()
  await nextTick()
}

function rowByIndex(wrapper: ReturnType<typeof mountTable>, index: number) {
  return wrapper.findAll('.g-treetable__row')[index]
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('GTreeTable 键盘导航', () => {
  it('roving tabindex 覆盖根节点行', () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('.g-treetable__row')
    expect(rows.map(row => row.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('ArrowDown 移动行焦点', async () => {
    const wrapper = mountTable()
    await rowByIndex(wrapper, 0).trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(rowByIndex(wrapper, 1).attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(rowByIndex(wrapper, 1).element)
  })

  it('ArrowRight 展开根节点，再按一次聚焦首个子节点', async () => {
    const wrapper = mountTable()
    await rowByIndex(wrapper, 0).trigger('keydown', { key: 'ArrowRight' })
    await settle()
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: '0' })
    expect(wrapper.findAll('.g-treetable__row')).toHaveLength(5)

    await rowByIndex(wrapper, 0).trigger('keydown', { key: 'ArrowRight' })
    await settle()
    expect(rowByIndex(wrapper, 1).attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(rowByIndex(wrapper, 1).element)
  })

  it('ArrowLeft 子节点回父节点并折叠', async () => {
    const wrapper = mountTable({ expandedKeys: { '0': true } })
    const childRow = wrapper.findAll('.g-treetable__row')[1]
    expect(childRow.text()).toContain('Resume')
    await childRow.trigger('keydown', { key: 'ArrowLeft' })
    await settle()
    expect(rowByIndex(wrapper, 0).attributes('tabindex')).toBe('0')

    await rowByIndex(wrapper, 0).trigger('keydown', { key: 'ArrowLeft' })
    await settle()
    expect(wrapper.emitted('node-collapse')?.[0]?.[0]).toMatchObject({ key: '0' })
    expect(wrapper.findAll('.g-treetable__row')).toHaveLength(3)
  })

  it('Space 切换行选择并同步 aria-selected', async () => {
    const wrapper = mountTable({ selectionMode: 'multiple' })
    expect(rowByIndex(wrapper, 0).attributes('aria-selected')).toBe('false')
    await rowByIndex(wrapper, 0).trigger('keydown', { key: ' ' })
    await settle()
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      '0': { checked: true, partialChecked: false }
    })
    expect(rowByIndex(wrapper, 0).attributes('aria-selected')).toBe('true')
  })

  it('keyboardNavigation=false 时不输出 tabindex', () => {
    const wrapper = mountTable({ keyboardNavigation: false })
    expect(wrapper.findAll('.g-treetable__row').every(row => row.attributes('tabindex') === undefined)).toBe(true)
  })
})

describe('GTreeTable 分页无头模式与 flex 滚动', () => {
  it('paginatorcontainer 提供 scope 与回调，隐藏默认 GPaginator', async () => {
    let scope: any = null
    const wrapper = mountTable(
      { paginator: true, rows: 2, alwaysShowPaginator: true },
      {
        paginatorcontainer: (slotScope: any) => {
          scope = slotScope
          return h('div', { class: 'custom-pager' }, `${slotScope.page + 1}/${slotScope.pageCount}`)
        }
      }
    )
    expect(wrapper.findAll('.g-paginator')).toHaveLength(0)
    expect(wrapper.find('.custom-pager').text()).toBe('1/2')
    expect(scope.totalRecords).toBe(3)
    expect(scope.first).toBe(0)
    expect(scope.last).toBe(2)
    expect(scope.page).toBe(0)
    expect(scope.pageCount).toBe(2)

    scope.nextPageCallback()
    await settle()
    expect(wrapper.emitted('update:first')?.[0]).toEqual([2])
    expect(wrapper.emitted('page')?.[0]?.[0]).toMatchObject({ first: 2, rows: 2 })
    expect(scope.page).toBe(1)
    expect(wrapper.findAll('.g-treetable__row')).toHaveLength(1)

    scope.prevPageCallback()
    await settle()
    expect(wrapper.emitted('update:first')?.[1]).toEqual([0])
  })

  it('未提供插槽时渲染默认 GPaginator', () => {
    const wrapper = mountTable({ paginator: true, rows: 2 })
    expect(wrapper.findAll('.g-paginator')).toHaveLength(1)
  })

  it('scrollHeight="flex" 输出 flex 类且不写 maxHeight', () => {
    const wrapper = mountTable({ scrollable: true, scrollHeight: 'flex' })
    expect(wrapper.classes()).toContain('g-treetable--flex')
    const scroll = wrapper.find('.g-treetable__scroll')
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('')
  })

  it('数字高度仍写 maxHeight', () => {
    const wrapper = mountTable({ scrollable: true, scrollHeight: '240px' })
    expect(wrapper.classes()).not.toContain('g-treetable--flex')
    const scroll = wrapper.find('.g-treetable__scroll')
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('240px')
  })
})
