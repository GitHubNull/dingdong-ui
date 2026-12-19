/**
 * 标签头拖拽换位：mousedown 阈值启动拖动，越过相邻标签中线即交换顺序。
 * 同时提供键盘左右移动（a11y）。纯指针几何，不依赖 ResizeObserver。
 */
import { ref, type Ref } from 'vue'

export interface TabDragOptions {
  /** 当前顺序 */
  order: Ref<string[]>
  /** 顺序变更回调 */
  onReorder: (next: string[]) => void
  /** 拖动启动阈值（px），防止误触点击 */
  threshold?: number
}

export function useTabDragReorder(options: TabDragOptions) {
  const threshold = options.threshold ?? 4
  const draggingKey = ref<string | null>(null)
  let startX = 0
  let started = false

  function onTabMousedown(event: MouseEvent, key: string): void {
    if (event.button !== 0) return
    startX = event.clientX
    started = false
    draggingKey.value = key
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp, { once: true })
  }

  function onMove(event: MouseEvent): void {
    const key = draggingKey.value
    if (key === null) return
    if (!started) {
      if (Math.abs(event.clientX - startX) < threshold) return
      started = true
    }
    // 找到当前标签 DOM，检测相邻标签中线
    const el = document.querySelector(`[data-tab-key="${key}"]`)
    if (!(el instanceof HTMLElement)) return
    const parent = el.parentElement
    if (!parent) return
    const siblings = Array.from(parent.querySelectorAll('[data-tab-key]')) as HTMLElement[]
    const idx = siblings.indexOf(el)
    const order = [...options.order.value]
    const orderIdx = order.indexOf(key)
    if (orderIdx === -1) return

    const rect = el.getBoundingClientRect()
    if (idx > 0) {
      const prev = siblings[idx - 1].getBoundingClientRect()
      if (rect.left < prev.left + prev.width / 2) {
        swap(order, orderIdx, orderIdx - 1)
        options.onReorder(order)
        return
      }
    }
    if (idx < siblings.length - 1) {
      const next = siblings[idx + 1].getBoundingClientRect()
      if (rect.left + rect.width > next.left + next.width / 2) {
        swap(order, orderIdx, orderIdx + 1)
        options.onReorder(order)
      }
    }
  }

  function onUp(): void {
    draggingKey.value = null
    started = false
    window.removeEventListener('mousemove', onMove)
  }

  function swap(arr: string[], a: number, b: number): void {
    const tmp = arr[a]
    arr[a] = arr[b]
    arr[b] = tmp
  }

  /** 键盘移动：dir -1 左移 / +1 右移 */
  function moveTab(key: string, dir: -1 | 1): void {
    const order = [...options.order.value]
    const idx = order.indexOf(key)
    const target = idx + dir
    if (idx === -1 || target < 0 || target >= order.length) return
    swap(order, idx, target)
    options.onReorder(order)
  }

  function cleanup(): void {
    window.removeEventListener('mousemove', onMove)
  }

  return { draggingKey, onTabMousedown, moveTab, cleanup }
}
