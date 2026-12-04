// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

import GTree from '@/components/ui/display/GTree.vue'
import { resetTreeDragState } from '@/components/ui/display/treeContext'
import { i18n } from '@/i18n'
import type { TreeNode } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

afterEach(() => resetTreeDragState())

function makeNodes(): TreeNode[] {
  return [
    { key: '0', label: 'A', children: [{ key: '0-0', label: 'A1' }] },
    { key: '1', label: 'B' },
    { key: '2', label: 'C' }
  ]
}

function mountDndTree(props: Record<string, unknown> = {}) {
  return mount(GTree, {
    props: {
      value: makeNodes(),
      expandedKeys: { '0': true },
      draggableNodes: true,
      droppableNodes: true,
      ...props
    },
    global: { plugins: [i18n] }
  })
}

function mockRect(el: Element, top: number, height: number) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    top,
    height,
    bottom: top + height,
    left: 0,
    right: 100,
    width: 100,
    x: 0,
    y: top,
    toJSON: () => ({})
  } as DOMRect)
}

describe('GTree 拖拽', () => {
  it('inserts into non-leaf targets without losing the dragged node or mutating input', async () => {
    const value = makeNodes()
    const wrapper = mountDndTree({ value })
    const rows = wrapper.findAll('.g-tree__node-content')
    await rows[3].trigger('dragstart', { dataTransfer: {} })
    mockRect(rows[0].element, 0, 100)
    await rows[0].trigger('dragover', { clientY: 50, dataTransfer: {} })
    await rows[0].trigger('drop', { dataTransfer: {} })
    const updated = wrapper.emitted('update:value')?.[0]?.[0] as TreeNode[]
    expect(updated[0].children?.map(n => n.key)).toEqual(['0-0', '2'])
    expect(value.map(n => n.key)).toEqual(['0', '1', '2'])
    expect(value[0].children).toHaveLength(1)
  })
  it('节点可拖拽属性', () => {
    const wrapper = mountDndTree()
    const contents = wrapper.findAll('.g-tree__node-content')
    expect(contents[0].attributes('draggable')).toBe('true')
  })

  it('dragover 中段判定 inside，drop 提交为子节点', async () => {
    const wrapper = mountDndTree()
    const contents = wrapper.findAll('.g-tree__node-content')
    // 拖 C 到 B
    await contents[3].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[2].element, 0, 100)
    await contents[2].trigger('dragover', { clientY: 50, dataTransfer: {} })
    await contents[2].trigger('drop', { dataTransfer: {} })

    const updated = wrapper.emitted('update:value')?.[0]?.[0] as TreeNode[]
    const b = updated.find(n => n.key === '1')!
    expect(b.children?.map(c => c.key)).toEqual(['2'])
    const dropEvent = wrapper.emitted('node-drop')?.[0]?.[0] as any
    expect(dropEvent.dropPosition).toBe(0)
    expect(dropEvent.dragNode.key).toBe('2')
    expect(dropEvent.dropNode.key).toBe('1')
    expect(dropEvent.value).toEqual(updated)
  })

  it('dragover 上 1/4 判定 before', async () => {
    const wrapper = mountDndTree()
    const contents = wrapper.findAll('.g-tree__node-content')
    await contents[3].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[2].element, 0, 100)
    await contents[2].trigger('dragover', { clientY: 10, dataTransfer: {} })
    await contents[2].trigger('drop', { clientY: 10, dataTransfer: {} })

    const updated = wrapper.emitted('update:value')?.[0]?.[0] as TreeNode[]
    expect(updated.map(n => n.key)).toEqual(['0', '2', '1'])
    expect((wrapper.emitted('node-drop')?.[0]?.[0] as any).dropPosition).toBe(-1)
  })

  it('dragover 下 1/4 判定 after', async () => {
    const wrapper = mountDndTree()
    const contents = wrapper.findAll('.g-tree__node-content')
    // 拖 B(key 1) 到 C(key 2) 之后 → 无变化但事件发出
    await contents[2].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[3].element, 0, 100)
    await contents[3].trigger('dragover', { clientY: 90, dataTransfer: {} })
    await contents[3].trigger('drop', { clientY: 90, dataTransfer: {} })
    const updated = wrapper.emitted('update:value')?.[0]?.[0] as TreeNode[]
    expect(updated.map(n => n.key)).toEqual(['0', '2', '1'])
    expect((wrapper.emitted('node-drop')?.[0]?.[0] as any).dropPosition).toBe(1)
  })

  it('不能拖入自身后代', async () => {
    const wrapper = mountDndTree()
    const contents = wrapper.findAll('.g-tree__node-content')
    // 拖 A 到 A1（后代）
    await contents[0].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[1].element, 0, 100)
    await contents[1].trigger('dragover', { clientY: 50, dataTransfer: {} })
    await contents[1].trigger('drop', { dataTransfer: {} })
    expect(wrapper.emitted('update:value')).toBeUndefined()
  })

  it('scope 不匹配拒绝投放', async () => {
    const nodes: TreeNode[] = [
      { key: '0', label: 'A', scope: 'left' },
      { key: '1', label: 'B', scope: 'right' }
    ]
    const wrapper = mount(GTree, {
      props: { value: nodes, draggableNodes: true, droppableNodes: true },
      global: { plugins: [i18n] }
    })
    const contents = wrapper.findAll('.g-tree__node-content')
    await contents[0].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[1].element, 0, 100)
    await contents[1].trigger('dragover', { clientY: 50, dataTransfer: {} })
    await contents[1].trigger('drop', { dataTransfer: {} })
    expect(wrapper.emitted('update:value')).toBeUndefined()
  })

  it('validateDrop 模式须调用 accept 才提交', async () => {
    const wrapper = mountDndTree({ validateDrop: true })
    const contents = wrapper.findAll('.g-tree__node-content')
    await contents[3].trigger('dragstart', { dataTransfer: {} })
    mockRect(contents[2].element, 0, 100)
    await contents[2].trigger('dragover', { clientY: 50, dataTransfer: {} })
    await contents[2].trigger('drop', { dataTransfer: {} })

    // 第一次 node-drop 带 accept，未提交
    expect(wrapper.emitted('update:value')).toBeUndefined()
    const first = wrapper.emitted('node-drop')?.[0]?.[0] as any
    expect(typeof first.accept).toBe('function')

    first.accept()
    expect(wrapper.emitted('update:value')).toHaveLength(1)
    expect(wrapper.emitted('node-drop')).toHaveLength(2)
    const committed = wrapper.emitted('node-drop')?.[1]?.[0] as any
    expect(committed.value.find((n: TreeNode) => n.key === '1')?.children?.[0]?.key).toBe('2')
  })

  it('node.draggable=false 的节点不可拖', () => {
    const wrapper = mount(GTree, {
      props: {
        value: [{ key: '0', label: 'Locked', draggable: false }],
        draggableNodes: true
      },
      global: { plugins: [i18n] }
    })
    expect(wrapper.find('.g-tree__node-content').attributes('draggable')).toBe('false')
  })
})
