import { nextTick, onMounted, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { setFeedbackScrollLock } from './feedbackScrollLock'

interface DialogEntry {
  root: Ref<HTMLElement | undefined>
  restore?: HTMLElement
  focus: () => void
}
const stack: DialogEntry[] = []
let layer = 2000
const focusable = 'button, [href], input, select, textarea, [tabindex]'

/** Modal/Confirm 共用有效弹层栈；隐藏或卸载不影响其他持有者。 */
export function useFeedbackDialog(options: {
  visible: () => boolean
  root: Ref<HTMLElement | undefined>
  escape: () => void
  enter?: (event: KeyboardEvent) => void
  initialFocus?: () => HTMLElement | undefined
  changed?: (visible: boolean) => void
}) {
  const owner = Symbol('feedback-dialog')
  const zIndex = ref(2000)
  let active = false
  let disposed = false
  const tabbables = () => Array.from(options.root.value?.querySelectorAll<HTMLElement>(focusable) ?? [])
    .filter(el => !el.hasAttribute('disabled') && el.getAttribute('tabindex') !== '-1'
      && el.getAttribute('type') !== 'hidden' && !el.closest('[hidden], [inert], [aria-hidden="true"], fieldset[disabled]')
      && el.style.display !== 'none')
  const entry: DialogEntry = {
    root: options.root,
    focus: () => (options.initialFocus?.() ?? tabbables()[0] ?? options.root.value)?.focus()
  }
  const isTop = () => stack[stack.length - 1] === entry
  const handleBodyScroll = (locked: boolean) => setFeedbackScrollLock(owner, locked)
  const deactivate = () => {
    if (!active) return
    const top = isTop()
    active = false
    stack.splice(stack.indexOf(entry), 1)
    // 先关闭下层时，后续顶层仍能恢复到最初触发元素。
    for (const child of stack) {
      if (child.restore && options.root.value?.contains(child.restore)) child.restore = entry.restore
    }
    handleBodyScroll(false)
    if (top) {
      const next = stack[stack.length - 1]
      if (entry.restore?.isConnected && (!next || next.root.value?.contains(entry.restore))) entry.restore.focus()
      else next?.focus()
    }
  }
  const sync = (visible: boolean) => {
    if (visible === active) return
    if (visible) {
      active = true
      entry.restore = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
      stack.push(entry)
      zIndex.value = ++layer
      handleBodyScroll(true)
      nextTick(() => { if (!disposed && active && isTop()) entry.focus() })
    } else deactivate()
    options.changed?.(visible)
  }
  const keydown = (event: KeyboardEvent) => {
    if (!active || !isTop() || event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      options.escape()
    } else if (event.key === 'Tab') {
      const items = tabbables()
      const first = items[0]; const last = items[items.length - 1]
      if (!first) { event.preventDefault(); options.root.value?.focus() }
      else if (event.shiftKey && (document.activeElement === first || !options.root.value?.contains(document.activeElement))) {
        event.preventDefault(); last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !options.root.value?.contains(document.activeElement))) {
        event.preventDefault(); first.focus()
      }
    } else if (event.key === 'Enter') options.enter?.(event)
  }
  onMounted(() => {
    document.addEventListener('keydown', keydown)
    sync(options.visible())
  })
  watch(options.visible, sync, { flush: 'post' })
  onBeforeUnmount(() => {
    disposed = true
    document.removeEventListener('keydown', keydown)
    deactivate()
    handleBodyScroll(false)
  })
  return { zIndex, handleBodyScroll, isTop }
}
