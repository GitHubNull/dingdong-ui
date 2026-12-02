/**
 * 行 roving tabindex 键盘导航：↑/↓/Home/End/PageUp/PageDown 移动，
 * Space/Enter 切换选择，Shift+↑/↓ 区间选择（只发一次选择事件）。
 */
import { computed, ref, watch } from 'vue'
import { clampIndex, isInteractiveTarget, moveIndex } from './keyboardNavigation'

export interface UseRovingRowKeyboardOptions {
  count: () => number
  disabled?: () => boolean
  pageSize?: () => number
  /** 翻页/排序/过滤等变化时重置焦点（不抢 DOM 焦点） */
  resetKey?: () => unknown
  onToggle?: (index: number, event: KeyboardEvent) => void
  onRange?: (from: number, to: number, event: KeyboardEvent) => void
  /** 组件自定义按键（←/→ 等）；返回 true 表示已处理 */
  onKey?: (event: KeyboardEvent, index: number) => boolean
}

export function useRovingRowKeyboard(options: UseRovingRowKeyboardOptions) {
  const focusedIndex = ref(0)
  const focusTick = ref(0)
  const anchor = ref(0)

  const enabled = computed(() => !options.disabled?.() && options.count() > 0)

  function currentIndex(): number {
    return clampIndex(focusedIndex.value, options.count())
  }

  /** tabindex 由可聚焦行数决定：只有一个 0，其余 -1；无行时不可聚焦 */
  function tabindexFor(index: number): 0 | -1 | undefined {
    if (!enabled.value) return undefined
    return currentIndex() === index ? 0 : -1
  }

  function moveTo(index: number): void {
    const target = clampIndex(index, options.count())
    if (target < 0 || target === focusedIndex.value) return
    focusedIndex.value = target
    anchor.value = target
    focusTick.value += 1
  }

  function extendRange(from: number, delta: number, event: KeyboardEvent): void {
    const target = clampIndex(from + delta, options.count())
    if (target < 0 || target === from) return
    event.preventDefault()
    focusedIndex.value = target
    focusTick.value += 1
    const start = clampIndex(anchor.value, options.count())
    options.onRange?.(start, target, event)
  }

  function handleKeydown(event: KeyboardEvent, index: number): void {
    if (!enabled.value) return
    if (isInteractiveTarget(event.target)) return
    if (options.onKey?.(event, index)) return

    const count = options.count()
    const current = clampIndex(index, count)
    const page = Math.max(1, options.pageSize?.() ?? 10)

    switch (event.key) {
      case 'ArrowDown':
        if (event.shiftKey && options.onRange) extendRange(current, 1, event)
        else {
          event.preventDefault()
          moveTo(moveIndex(current, 1, count))
        }
        break
      case 'ArrowUp':
        if (event.shiftKey && options.onRange) extendRange(current, -1, event)
        else {
          event.preventDefault()
          moveTo(moveIndex(current, -1, count))
        }
        break
      case 'Home':
        event.preventDefault()
        moveTo(0)
        break
      case 'End':
        event.preventDefault()
        moveTo(count - 1)
        break
      case 'PageDown':
        event.preventDefault()
        moveTo(Math.min(count - 1, current + page))
        break
      case 'PageUp':
        event.preventDefault()
        moveTo(Math.max(0, current - page))
        break
      case ' ':
      case 'Enter':
        if (options.onToggle) {
          event.preventDefault()
          options.onToggle(current, event)
        }
        break
      default:
        break
    }
  }

  /** 鼠标点击/Tab 进入某行：同步焦点索引，但不触发编程式聚焦 */
  function onRowFocus(index: number): void {
    if (!enabled.value) return
    const target = clampIndex(index, options.count())
    if (target < 0) return
    // 编程式聚焦（移动/区间选择后）时 focusedIndex 已同步，不重置区间锚点
    if (target === focusedIndex.value) return
    focusedIndex.value = target
    anchor.value = target
  }

  function reset(): void {
    focusedIndex.value = 0
    anchor.value = 0
  }

  if (options.resetKey) {
    watch(() => options.resetKey?.(), reset)
  }

  return {
    enabled,
    focusedIndex,
    focusTick,
    tabindexFor,
    handleKeydown,
    onRowFocus,
    reset,
    focusAt: moveTo
  }
}
