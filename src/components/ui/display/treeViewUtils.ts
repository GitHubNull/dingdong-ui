/** GTree / GOrganizationChart 交互辅助；不修改 TreeTable 的共享路径。 */
import type { TreeNode } from '../types'
import type { DropPosition } from './treeUtils'

/** 一次遍历中按原对象识别落点，避免 remove 后克隆祖先使 insert 丢失落点。 */
export function moveTreeNode(nodes: TreeNode[], drag: TreeNode, drop: TreeNode, position: DropPosition): TreeNode[] {
  const visit = (list: TreeNode[]): TreeNode[] => list.flatMap(node => {
    if (node === drag) return []
    const next = node.children ? { ...node, children: visit(node.children) } : node
    if (node !== drop) return [next]
    if (position === 'before') return [drag, next]
    if (position === 'after') return [next, drag]
    return [{ ...next, children: [...(next.children ?? []), drag] }]
  })
  return visit(nodes)
}
