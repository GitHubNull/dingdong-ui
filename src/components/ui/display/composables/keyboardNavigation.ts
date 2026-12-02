/**
 * 行级键盘导航纯工具（DataTable / TreeTable / Tree 共用）。
 */

/** 焦点落在行内交互元素（输入框、按钮、链接、勾选框等）时不处理行级按键 */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return !!target.closest(
    'input, textarea, select, button, a[href], [contenteditable="true"], [role="button"], [role="checkbox"], [role="radio"], [role="textbox"]'
  )
}

export function clampIndex(index: number, length: number): number {
  if (length <= 0) return -1
  return Math.min(Math.max(index, 0), length - 1)
}

export function moveIndex(index: number, delta: number, length: number): number {
  return clampIndex(index + delta, length)
}

/** 闭区间索引列表（含两端），用于 Shift 区间选择 */
export function rangeIndices(from: number, to: number): number[] {
  const start = Math.min(from, to)
  const end = Math.max(from, to)
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i)
}
