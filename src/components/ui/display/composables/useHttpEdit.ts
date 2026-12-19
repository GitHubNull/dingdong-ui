/**
 * 编辑态：textarea 覆盖层的值同步、滚动同步、IME 守护、撤销/重做（Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z）。
 * 编辑前压入旧值快照；连续输入按时间窗合并；preventDefault 屏蔽浏览器原生撤销。
 */
import { onUnmounted, ref, type Ref } from 'vue'
import { UndoStack, type UndoSnapshot } from '../httpUtils/httpUndoStack'

export interface HttpEditOptions {
  /** 当前文本（响应式） */
  text: () => string
  /** 文本变更回调 */
  onChange: (text: string) => void
  maxUndoSteps?: number
  /** 输入合并窗口 ms */
  mergeWindowMs?: number
}

export function useHttpEdit(options: HttpEditOptions) {
  const stack = new UndoStack(options.maxUndoSteps ?? 5)
  const composing = ref(false)
  let lastSnapshot: UndoSnapshot | null = null

  function snapshotOf(el: HTMLTextAreaElement, text: string): UndoSnapshot {
    return { text, selectionStart: el.selectionStart, selectionEnd: el.selectionEnd, time: Date.now() }
  }

  /** input 事件：先压入编辑前快照，再通知变更 */
  function onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement
    if (composing.value) {
      options.onChange(el.value)
      return
    }
    if (lastSnapshot) stack.push(lastSnapshot)
    lastSnapshot = null
    options.onChange(el.value)
  }

  /** 每次 keydown 前记录当前快照候选（编辑发生前的状态） */
  function captureSnapshot(el: HTMLTextAreaElement): void {
    lastSnapshot = snapshotOf(el, options.text())
  }

  function onCompositionStart(): void {
    composing.value = true
  }

  function onCompositionEnd(event: Event): void {
    composing.value = false
    const el = event.target as HTMLTextAreaElement
    if (lastSnapshot) {
      //  composition 期间整体作为一步
      stack.push({ ...lastSnapshot, time: Date.now() - (options.mergeWindowMs ?? 500) - 1 })
      lastSnapshot = null
    }
    options.onChange(el.value)
  }

  function applySnapshot(el: HTMLTextAreaElement, snap: UndoSnapshot): void {
    options.onChange(snap.text)
    // 等 DOM 更新后还原光标
    requestAnimationFrame(() => {
      el.value = snap.text
      el.selectionStart = snap.selectionStart
      el.selectionEnd = snap.selectionEnd
    })
  }

  function onKeydown(event: KeyboardEvent): void {
    const el = event.target as HTMLTextAreaElement
    const isUndo = event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === 'z'
    const isRedo = (event.ctrlKey && event.key.toLowerCase() === 'y') ||
      (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'z')
    if (!isUndo && !isRedo) return
    event.preventDefault()
    const current = snapshotOf(el, options.text())
    const target = isUndo ? stack.undo(current) : stack.redo(current)
    if (target) applySnapshot(el, target)
  }

  function clear(): void {
    stack.clear()
    lastSnapshot = null
  }

  onUnmounted(clear)

  return {
    composing,
    canUndo: () => stack.canUndo,
    canRedo: () => stack.canRedo,
    onInput,
    onKeydown,
    onCompositionStart,
    onCompositionEnd,
    captureSnapshot,
    clear
  }
}

/** 滚动同步：把 textarea 的滚动位置同步给行渲染容器 */
export function syncScroll(source: Ref<HTMLTextAreaElement | undefined>, target: Ref<HTMLElement | undefined>): () => void {
  const onScroll = () => {
    const el = source.value
    const box = target.value
    if (!el || !box) return
    box.scrollTop = el.scrollTop
    box.scrollLeft = el.scrollLeft
  }
  return onScroll
}
