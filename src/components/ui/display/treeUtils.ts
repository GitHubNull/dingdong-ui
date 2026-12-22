/**
 * 树组件纯逻辑：可见节点展平、checkbox 级联、过滤、拖拽落点。
 * GTree / GTreeTable / GOrganizationChart 共用。
 */
import type { TreeExpandedKeys, TreeFilterMode, TreeNode, TreeSelectionKeys } from '../types'
import { matchValue, resolveFieldValue } from './listUtils'

export interface FlatTreeNode {
  node: TreeNode
  key: string
  level: number
  indexPath: number[]
  parentKey: string | null
}

export function nodeKey(node: TreeNode, path: number[]): string {
  if (node?.key !== undefined && node?.key !== null) return String(node.key)
  return path.join('-')
}

export function walkVisible(
  nodes: TreeNode[] | undefined,
  expandedKeys: TreeExpandedKeys | undefined,
  level = 0,
  parentKey: string | null = null,
  path: number[] = []
): FlatTreeNode[] {
  const result: FlatTreeNode[] = []
  ;(nodes ?? []).forEach((node, index) => {
    const indexPath = [...path, index]
    const key = nodeKey(node, indexPath)
    result.push({ node, key, level, indexPath, parentKey })
    if (node.children?.length && expandedKeys?.[key]) {
      result.push(...walkVisible(node.children, expandedKeys, level + 1, key, indexPath))
    }
  })
  return result
}

export function collectAllKeys(nodes: TreeNode[] | undefined, path: number[] = []): string[] {
  const keys: string[] = []
  ;(nodes ?? []).forEach((node, index) => {
    const indexPath = [...path, index]
    keys.push(nodeKey(node, indexPath))
    if (node.children?.length) keys.push(...collectAllKeys(node.children, indexPath))
  })
  return keys
}

export interface FoundNode {
  node: TreeNode
  parents: TreeNode[]
  indexPath: number[]
}

export function findNodeWithParents(nodes: TreeNode[] | undefined, key: string, path: number[] = []): FoundNode | null {
  for (let i = 0; i < (nodes?.length ?? 0); i++) {
    const node = nodes![i]
    const indexPath = [...path, i]
    if (nodeKey(node, indexPath) === key) return { node, parents: [], indexPath }
    if (node.children?.length) {
      const found = findNodeWithParents(node.children, key, indexPath)
      if (found) return { ...found, parents: [node, ...found.parents] }
    }
  }
  return null
}

export function findNodeByKey(nodes: TreeNode[] | undefined, key: string): TreeNode | null {
  return findNodeWithParents(nodes, key)?.node ?? null
}

function applyCheckState(
  next: TreeSelectionKeys,
  node: TreeNode,
  path: number[],
  checked: boolean
): void {
  const key = nodeKey(node, path)
  if (checked) next[key] = { checked: true, partialChecked: false }
  else delete next[key]
  node.children?.forEach((child, index) => applyCheckState(next, child, [...path, index], checked))
}

function refreshAncestors(next: TreeSelectionKeys, _node: TreeNode, parents: TreeNode[], indexPath: number[]): void {
  for (let depth = parents.length - 1; depth >= 0; depth--) {
    const parent = parents[depth]
    const parentPath = indexPath.slice(0, depth + 1)
    const parentKey = nodeKey(parent, parentPath)
    const childStates = (parent.children ?? []).map((child, index) => {
      const key = nodeKey(child, [...parentPath, index])
      return next[key] ?? {}
    })
    const allChecked = childStates.length > 0 && childStates.every(state => state.checked)
    const anyChecked = childStates.some(state => state.checked || state.partialChecked)
    if (allChecked) next[parentKey] = { checked: true, partialChecked: false }
    else if (anyChecked) next[parentKey] = { checked: false, partialChecked: true }
    else delete next[parentKey]
  }
}

/** checkbox 级联：勾选/取消节点及其后代，并向上刷新父节点 partial 状态 */
export function toggleCheckState(
  selectionKeys: TreeSelectionKeys | undefined,
  nodes: TreeNode[] | undefined,
  key: string,
  checked: boolean
): TreeSelectionKeys {
  const next: TreeSelectionKeys = { ...(selectionKeys ?? {}) }
  const found = findNodeWithParents(nodes, key)
  if (!found) return next
  applyCheckState(next, found.node, found.indexPath, checked)
  refreshAncestors(next, found.node, found.parents, found.indexPath)
  return next
}

export function isNodeChecked(selectionKeys: TreeSelectionKeys | undefined, key: string): boolean {
  return !!selectionKeys?.[key]?.checked
}

export function isNodePartialChecked(selectionKeys: TreeSelectionKeys | undefined, key: string): boolean {
  return !!selectionKeys?.[key]?.partialChecked
}

/** 树过滤：lenient 命中节点保留整棵子树；strict 只保留命中链。filterBy 支持逗号分隔多字段或取值函数 */
export function filterTree(
  nodes: TreeNode[] | undefined,
  query: string | undefined | null,
  filterBy: string | ((node: TreeNode) => any) = 'label',
  mode: TreeFilterMode = 'lenient',
  locale?: string
): TreeNode[] {
  if (!query) return [...(nodes ?? [])]
  const matchers: ((node: TreeNode) => any)[] =
    typeof filterBy === 'function'
      ? [filterBy]
      : filterBy.split(',').map(field => {
          const name = field.trim()
          return (node: TreeNode) => resolveFieldValue(node, name)
        })
  const visit = (list: TreeNode[] | undefined, path: number[]): TreeNode[] => {
    const result: TreeNode[] = []
    ;(list ?? []).forEach((node, index) => {
      const matched = matchers.some(get => matchValue(get(node), query, 'contains', locale))
      const filteredChildren = visit(node.children, [...path, index])
      if (matched) {
        result.push(mode === 'lenient' ? node : { ...node, children: filteredChildren })
      } else if (filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren })
      }
    })
    return result
  }
  return visit(nodes, [])
}

export type DropPosition = 'before' | 'inside' | 'after'

export function isDescendant(ancestor: TreeNode, node: TreeNode): boolean {
  if (!ancestor?.children) return false
  return ancestor.children.some(child => child === node || isDescendant(child, node))
}

/** 拖拽落点合法性：不能落到自身或自身后代 */
export function canDropNode(dragNode: TreeNode, dropNode: TreeNode, _position: DropPosition): boolean {
  if (!dragNode || !dropNode || dragNode === dropNode) return false
  return !isDescendant(dragNode, dropNode)
}

/** draggableScope / droppableScope 匹配（PrimeVue hasCommonScope 同款） */
export function hasCommonScope(
  dragScope: string | string[] | null | undefined,
  dropScope: string | string[] | null | undefined
): boolean {
  if (dragScope == null && dropScope == null) return true
  if (dragScope == null || dropScope == null) return false
  const drags = Array.isArray(dragScope) ? dragScope : [dragScope]
  const drops = Array.isArray(dropScope) ? dropScope : [dropScope]
  return drags.some(scope => drops.includes(scope))
}

function removeNode(nodes: TreeNode[], target: TreeNode): TreeNode[] {
  const result: TreeNode[] = []
  for (const node of nodes) {
    if (node === target) continue
    if (node.children?.length) {
      result.push({ ...node, children: removeNode(node.children, target) })
    } else {
      result.push(node)
    }
  }
  return result
}

function insertNode(
  nodes: TreeNode[],
  dropNode: TreeNode,
  dragNode: TreeNode,
  position: DropPosition
): TreeNode[] {
  const result: TreeNode[] = []
  for (const node of nodes) {
    if (node === dropNode) {
      if (position === 'before') result.push(dragNode, node)
      else if (position === 'after') result.push(node, dragNode)
      else result.push({ ...node, children: [...(node.children ?? []), dragNode] })
      continue
    }
    if (node.children?.length) {
      result.push({ ...node, children: insertNode(node.children, dropNode, dragNode, position) })
    } else {
      result.push(node)
    }
  }
  return result
}

/** 拖拽移动：返回新树（不可变），调用方负责 v-model:value 更新 */
export function moveNode(
  nodes: TreeNode[] | undefined,
  dragNode: TreeNode,
  dropNode: TreeNode,
  position: DropPosition
): TreeNode[] {
  const source = nodes ?? []
  const without = removeNode(source, dragNode)
  return insertNode(without, dropNode, dragNode, position)
}

export function toggleExpanded(
  expandedKeys: TreeExpandedKeys | undefined,
  key: string
): TreeExpandedKeys {
  const next = { ...(expandedKeys ?? {}) }
  if (next[key]) delete next[key]
  else next[key] = true
  return next
}
