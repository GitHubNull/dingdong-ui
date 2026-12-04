import { computed, onUnmounted, ref, watch } from 'vue'
import type { DataTableContext } from './dataTableContext'
import { alignRangeToStep, computeVirtualRange } from './virtualRange'

/** 表格固定行高路径：同一 size 驱动行盒、占位、定位和动态锚点。 */
export function useDataTableVirtual(ctx: DataTableContext) {
  const options = computed(() => ctx.props.virtualScrollerOptions)
  const enabled = computed(() => !!options.value && !options.value.disabled && !!ctx.props.scrollable)
  const itemSize = computed(() => {
    if (!enabled.value) return 0
    const size = options.value?.itemSize
    // 公共二维契约：[height, width]。显式无效步长关闭虚拟化，不以 density 偷换。
    const value = Array.isArray(size) ? size[0] : size
    if (value !== undefined) return Number.isFinite(value) && value > 0 ? value : 0
    return ctx.density.tokens.value?.rowHeight ?? 0
  })
  const scrollTop = ref(0)
  const viewportHeight = ref(0)
  const count = computed(() => ctx.flatRows.value.length)
  let detach: (() => void) | undefined
  function sync() {
    const el = ctx.scrollEl.value
    if (!el) return
    viewportHeight.value = el.clientHeight
    scrollTop.value = el.scrollTop
  }
  watch([ctx.scrollEl, enabled], ([el, active]) => {
    detach?.()
    detach = undefined
    if (!el || !active) return
    sync()
    el.addEventListener('scroll', sync, { passive: true })
    detach = () => el.removeEventListener('scroll', sync)
  }, { immediate: true, flush: 'post' })
  onUnmounted(() => detach?.())

  function setOffset(offset: number) {
    const max = Math.max(0, count.value * itemSize.value - viewportHeight.value)
    scrollTop.value = Math.min(max, Math.max(0, offset))
    if (ctx.scrollEl.value) ctx.scrollEl.value.scrollTop = scrollTop.value
  }
  watch([itemSize, count], ([size], [oldSize, oldCount]) => {
    if (size <= 0) return
    const oldMax = Math.max(0, oldSize * oldCount - viewportHeight.value)
    const atEnd = oldMax > 0 && scrollTop.value >= oldMax - 1
    const anchor = oldSize > 0 ? Math.floor(scrollTop.value / oldSize) : 0
    setOffset(atEnd ? Infinity : anchor * size)
  })
  const virtualRange = computed(() => itemSize.value > 0 ? computeVirtualRange({
    scrollOffset: scrollTop.value,
    viewportSize: viewportHeight.value,
    itemSize: itemSize.value,
    numItems: count.value,
    numToleratedItems: options.value?.numToleratedItems
  }) : null)
  const visibleFlatRows = computed(() => {
    const range = virtualRange.value
    return range ? ctx.flatRows.value.slice(range.first, range.last + 1) : ctx.flatRows.value
  })
  let lastLazyRange = ''
  watch(virtualRange, range => {
    if (!range || !options.value?.lazy) { lastLazyRange = ''; return }
    const step = ctx.state.rows.value > 0 ? ctx.state.rows.value : Math.max(1, range.last - range.first + 1)
    const aligned = alignRangeToStep(range, step, count.value)
    const signature = `${aligned.first}-${aligned.last}`
    if (signature === lastLazyRange) return
    lastLazyRange = signature
    ctx.emitEvent('lazy-load', aligned)
  }, { immediate: true })
  function scrollToIndex(index: number) {
    if (itemSize.value <= 0 || !Number.isFinite(index)) return
    sync()
    setOffset(Math.floor(index) * itemSize.value)
  }
  return { itemSize, virtualRange, visibleFlatRows, scrollToIndex }
}
