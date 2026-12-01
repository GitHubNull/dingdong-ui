// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  canDropNode,
  collectAllKeys,
  findNodeByKey,
  findNodeWithParents,
  filterTree,
  isDescendant,
  isNodeChecked,
  isNodePartialChecked,
  moveNode,
  nodeKey,
  toggleCheckState,
  toggleExpanded,
  walkVisible
} from '@/components/ui/display/treeUtils'
import type { TreeNode } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function makeTree(): TreeNode[] {
  return [
    {
      key: '0',
      label: 'Root',
      children: [
        { key: '0-0', label: 'Child A' },
        {
          key: '0-1',
          label: 'Child B',
          children: [{ key: '0-1-0', label: 'Grand' }]
        }
      ]
    },
    { key: '1', label: 'Other' }
  ]
}

describe('treeUtils', () => {
  it('nodeKey 优先 node.key，缺省用路径拼接', () => {
    expect(nodeKey({ key: 'x' }, [0, 1])).toBe('x')
    expect(nodeKey({ label: 'a' }, [0, 1])).toBe('0-1')
  })

  it('walkVisible 仅展开 expandedKeys 命中的子树', () => {
    const tree = makeTree()
    expect(walkVisible(tree, {})).toHaveLength(2)
    const flat = walkVisible(tree, { '0': true })
    expect(flat.map(f => f.key)).toEqual(['0', '0-0', '0-1', '1'])
    expect(flat[1].level).toBe(1)
    expect(flat[1].parentKey).toBe('0')
    const deep = walkVisible(tree, { '0': true, '0-1': true })
    expect(deep.map(f => f.key)).toEqual(['0', '0-0', '0-1', '0-1-0', '1'])
  })

  it('collectAllKeys / findNodeByKey / findNodeWithParents', () => {
    const tree = makeTree()
    expect(collectAllKeys(tree)).toEqual(['0', '0-0', '0-1', '0-1-0', '1'])
    expect(findNodeByKey(tree, '0-1-0')?.label).toBe('Grand')
    const found = findNodeWithParents(tree, '0-1-0')
    expect(found?.parents.map(p => p.key)).toEqual(['0', '0-1'])
    expect(findNodeByKey(tree, 'missing')).toBeNull()
  })

  it('toggleCheckState 级联子节点并刷新父节点 partial 状态', () => {
    const tree = makeTree()
    const checked = toggleCheckState({}, tree, '0-0', true)
    expect(isNodeChecked(checked, '0-0')).toBe(true)
    expect(isNodePartialChecked(checked, '0')).toBe(true)

    const all = toggleCheckState(checked, tree, '0-1', true)
    expect(isNodeChecked(all, '0-1')).toBe(true)
    expect(isNodeChecked(all, '0-1-0')).toBe(true)
    expect(isNodeChecked(all, '0')).toBe(true)

    const removed = toggleCheckState(all, tree, '0-0', false)
    expect(isNodeChecked(removed, '0-0')).toBe(false)
    expect(isNodePartialChecked(removed, '0')).toBe(true)
    expect(removed['0-0']).toBeUndefined()
  })

  it('filterTree lenient 保留命中子树，strict 只保留命中链', () => {
    const tree = makeTree()
    const lenient = filterTree(tree, 'child b', 'label', 'lenient')
    expect(lenient).toHaveLength(1)
    expect(lenient[0].children?.map(c => c.key)).toEqual(['0-1'])

    const strict = filterTree(tree, 'grand', 'label', 'strict')
    expect(strict[0].children?.[0].key).toBe('0-1')
    expect(strict[0].children?.[0].children?.map(c => c.key)).toEqual(['0-1-0'])

    expect(filterTree(tree, '', 'label')).toHaveLength(2)
  })

  it('isDescendant / canDropNode 禁止落到自身或后代', () => {
    const tree = makeTree()
    const root = tree[0]
    const child = root.children![1]
    const grand = child.children![0]
    expect(isDescendant(root, grand)).toBe(true)
    expect(canDropNode(child, grand, 'inside')).toBe(false)
    expect(canDropNode(child, child, 'before')).toBe(false)
    expect(canDropNode(child, tree[1], 'before')).toBe(true)
  })

  it('moveNode 返回新树且不修改原树', () => {
    const tree = makeTree()
    const child = tree[0].children![0]
    const moved = moveNode(tree, child, tree[1], 'after')
    expect(moved.map(n => n.key)).toEqual(['0', '1', '0-0'])
    expect(moved[0].children?.map(c => c.key)).toEqual(['0-1'])
    expect(tree[0].children).toHaveLength(2)

    const inside = moveNode(tree, tree[1], child, 'inside')
    const newChild = inside[0].children![0]
    expect(newChild.children?.map(c => c.key)).toEqual(['1'])
  })

  it('toggleExpanded 切换展开状态且不修改原对象', () => {
    const expanded = { '0': true }
    const next = toggleExpanded(expanded, '1')
    expect(next).toEqual({ '0': true, '1': true })
    expect(toggleExpanded(next, '0')).toEqual({ '1': true })
    expect(expanded).toEqual({ '0': true })
  })
})
