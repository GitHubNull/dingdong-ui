// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import GTree from '@/components/ui/display/GTree.vue'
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
      label: 'Documents',
      children: [
        { key: '0-0', label: 'Work' },
        { key: '0-1', label: 'Home' }
      ]
    },
    { key: '1', label: 'Pictures' }
  ]
}

function mountTree(props: Record<string, unknown> = {}) {
  return mount(GTree, {
    props: { value: makeNodes(), ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

async function settle(): Promise<void> {
  await nextTick()
  await nextTick()
}

function nodeEl(wrapper: ReturnType<typeof mountTree>, key: string) {
  return wrapper.findAll('.g-tree__node').find(node => node.attributes('data-g-tree-key') === key)!
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('GTree 键盘导航', () => {
  it('roving tabindex：首个可见节点为 0，其余 -1', () => {
    const wrapper = mountTree()
    const nodes = wrapper.findAll('.g-tree__node')
    expect(nodes.map(node => node.attributes('tabindex'))).toEqual(['0', '-1'])
  })

  it('ArrowDown/ArrowUp 在可见节点间移动焦点', async () => {
    const wrapper = mountTree()
    await nodeEl(wrapper, '0').trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(nodeEl(wrapper, '1').attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(nodeEl(wrapper, '1').element)

    await nodeEl(wrapper, '1').trigger('keydown', { key: 'ArrowUp' })
    await settle()
    expect(nodeEl(wrapper, '0').attributes('tabindex')).toBe('0')
  })

  it('ArrowRight 展开节点，再按一次进入首个子节点', async () => {
    const wrapper = mountTree()
    await nodeEl(wrapper, '0').trigger('keydown', { key: 'ArrowRight' })
    await settle()
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: '0' })
    expect(wrapper.findAll('.g-tree__node-label').map(n => n.text())).toEqual([
      'Documents',
      'Work',
      'Home',
      'Pictures'
    ])

    await nodeEl(wrapper, '0').trigger('keydown', { key: 'ArrowRight' })
    await settle()
    expect(nodeEl(wrapper, '0-0').attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(nodeEl(wrapper, '0-0').element)
  })

  it('ArrowLeft 子节点回父节点，父节点折叠', async () => {
    const wrapper = mountTree({ expandedKeys: { '0': true } })
    await nodeEl(wrapper, '0-0').trigger('keydown', { key: 'ArrowLeft' })
    await settle()
    expect(nodeEl(wrapper, '0').attributes('tabindex')).toBe('0')

    await nodeEl(wrapper, '0').trigger('keydown', { key: 'ArrowLeft' })
    await settle()
    expect(wrapper.emitted('node-collapse')?.[0]?.[0]).toMatchObject({ key: '0' })
    expect(wrapper.findAll('.g-tree__node-label').map(n => n.text())).toEqual(['Documents', 'Pictures'])
  })

  it('Space 单选选择节点并更新 selectionKeys', async () => {
    const wrapper = mountTree({ selectionMode: 'single' })
    await nodeEl(wrapper, '0').trigger('keydown', { key: ' ' })
    await settle()
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      '0': { checked: true, partialChecked: false }
    })
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: '0' })
  })

  it('keyboardNavigation=false 时不输出 tabindex 且不处理按键', async () => {
    const wrapper = mountTree({ keyboardNavigation: false })
    expect(wrapper.findAll('.g-tree__node').every(node => node.attributes('tabindex') === undefined)).toBe(true)
    await nodeEl(wrapper, '0').trigger('keydown', { key: 'ArrowRight' })
    await settle()
    expect(wrapper.findAll('.g-tree__node-label').map(n => n.text())).toEqual(['Documents', 'Pictures'])
  })
})
