/**
 * GOrderList 移动纯逻辑：选中项整体上移/置顶/下移/置底，保持相对顺序。
 */
import type { OrderListMoveDirection } from '../types'
import { selectionKey } from './listUtils'

export function moveSelected<T>(
  items: T[],
  selected: T[],
  dataKey: string | ((data: any) => any) | undefined | null,
  direction: OrderListMoveDirection
): { items: T[]; moved: boolean } {
  const source = [...(items ?? [])]
  if (!selected || selected.length === 0) return { items: source, moved: false }
  const selectedKeys = new Set(selected.map(item => selectionKey(item, dataKey)))
  const isSelected = (item: T) => selectedKeys.has(selectionKey(item, dataKey))
  if (!source.some(isSelected)) return { items: source, moved: false }

  let result: T[]
  if (direction === 'top') {
    result = [...source.filter(isSelected), ...source.filter(item => !isSelected(item))]
  } else if (direction === 'bottom') {
    result = [...source.filter(item => !isSelected(item)), ...source.filter(isSelected)]
  } else {
    result = [...source]
    if (direction === 'up') {
      for (let i = 1; i < result.length; i++) {
        if (isSelected(result[i]) && !isSelected(result[i - 1])) {
          ;[result[i - 1], result[i]] = [result[i], result[i - 1]]
        }
      }
    } else {
      for (let i = result.length - 2; i >= 0; i--) {
        if (isSelected(result[i]) && !isSelected(result[i + 1])) {
          ;[result[i], result[i + 1]] = [result[i + 1], result[i]]
        }
      }
    }
  }

  const moved = result.some((item, index) => selectionKey(item, dataKey) !== selectionKey(source[index], dataKey))
  return { items: result, moved }
}
