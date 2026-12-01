/**
 * 响应式堆叠：matchMedia 监听断点切换 stacked。
 * 仅窗口级 matchMedia 监听，不做元素尺寸测量（符合布局约束）。
 */
import { onUnmounted, ref, watch, type Ref } from 'vue'

export function useResponsiveStack(responsive: Ref<boolean | undefined>, breakpoint: Ref<string | undefined>) {
  const stacked = ref(false)
  let mql: MediaQueryList | null = null

  const onChange = (event: MediaQueryListEvent): void => {
    stacked.value = event.matches
  }

  function detach(): void {
    mql?.removeEventListener?.('change', onChange)
    mql = null
  }

  function attach(): void {
    detach()
    if (responsive.value === false || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      stacked.value = false
      return
    }
    mql = window.matchMedia(`(max-width: ${breakpoint.value ?? '960px'})`)
    stacked.value = mql.matches
    mql.addEventListener?.('change', onChange)
  }

  watch([responsive, breakpoint], attach, { immediate: true })
  onUnmounted(detach)

  return { stacked }
}
