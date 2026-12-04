import type { TreeNode, TreeTableProps } from '../types'
import { resolveFieldValue } from './listUtils'

const SOURCE_NODE = Symbol('tree-table-source')
type KeyedNode = TreeNode & { [SOURCE_NODE]?: TreeNode }

/** 为共享树算法提供稳定 key，不修改调用方节点；源索引在排序/筛选/分页前固定。 */
export function treeTableKeyedNodes(nodes: TreeNode[] | undefined, dataKey: TreeTableProps['dataKey'], path: number[] = []): TreeNode[] {
  return (nodes ?? []).map((node, index) => {
    const indexPath = [...path, index]
    const resolved = resolveFieldValue(node, dataKey)
    return {
      ...node,
      [SOURCE_NODE]: node,
      key: String(resolved ?? node.key ?? indexPath.join('-')),
      children: node.children ? treeTableKeyedNodes(node.children, dataKey, indexPath) : undefined
    }
  })
}

/** 槽和事件保留调用方原始节点身份。 */
export function treeTableSourceNode(node: TreeNode): TreeNode {
  return (node as KeyedNode)[SOURCE_NODE] ?? node
}
