import { computed, getCurrentInstance, onUnmounted, ref, watch, type Ref } from 'vue'
import type { SpeedDialProps } from '../types'

const POSITION_CLASSES = {
  top: 'g-speeddial__tooltip--top', bottom: 'g-speeddial__tooltip--bottom',
  left: 'g-speeddial__tooltip--left', right: 'g-speeddial__tooltip--right'
}

/** Tooltip 留在动作项内，不改变菜单的绝对定位层级。 */
export function useSpeedDialTooltip(props: SpeedDialProps, visible: Readonly<Ref<boolean>>) {
  const tooltipIndex = ref<number | null>(null)
  const tooltipId = `g-speeddial-tooltip-${getCurrentInstance()!.uid}`
  const tooltipClass = computed(() => POSITION_CLASSES[props.tooltipOptions?.position ?? 'right'])
  let hover: number | null = null
  let focus: number | null = null
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let hideTimer: ReturnType<typeof setTimeout> | undefined

  function cancelTimers() {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
    showTimer = hideTimer = undefined
  }
  function clearTooltip() {
    cancelTimers()
    tooltipIndex.value = hover = focus = null
  }
  function enabled(index: number, source: 'hover' | 'focus') {
    const item = props.model?.[index]
    const event = props.tooltipOptions?.event ?? 'hover'
    return props.tooltipOptions && visible.value && !props.disabled && !props.actionButtonProps?.disabled &&
      item?.label && !item.disabled && (event === source || event === 'both')
  }
  function enter(index: number, source: 'hover' | 'focus') {
    if (!enabled(index, source)) return
    if (source === 'hover') hover = index
    else focus = index
    cancelTimers()
    showTimer = setTimeout(() => {
      showTimer = undefined
      if (enabled(index, source)) tooltipIndex.value = index
    }, Math.max(0, props.tooltipOptions?.showDelay ?? 0))
  }
  function leave(index: number, source: 'hover' | 'focus') {
    if (source === 'hover' && hover === index) hover = null
    if (source === 'focus' && focus === index) focus = null
    if (hover !== null || focus !== null) return
    cancelTimers()
    hideTimer = setTimeout(() => {
      hideTimer = undefined
      tooltipIndex.value = null
    }, Math.max(0, props.tooltipOptions?.hideDelay ?? 0))
  }
  function tooltipEvents(index: number) {
    return {
      mouseenter: () => enter(index, 'hover'), mouseleave: () => leave(index, 'hover'),
      focus: () => enter(index, 'focus'), blur: () => leave(index, 'focus')
    }
  }
  watch([visible, () => props.disabled, () => props.model, () => props.tooltipOptions,
    () => props.actionButtonProps?.disabled], clearTooltip, { deep: true })
  onUnmounted(clearTooltip)
  return { tooltipIndex, tooltipId, tooltipClass, tooltipEvents, clearTooltip }
}
