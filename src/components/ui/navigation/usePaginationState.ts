import { computed, ref, watch } from 'vue'
import { clampFirst, pageCountOf } from '../display/listUtils'

interface PaginationStateProps {
  current?: number
  pageSize?: number
  total?: number
  disabled?: boolean
}

const positiveInteger = (value: number | undefined, fallback: number) =>
  Number.isFinite(value) && value! >= 1 ? Math.floor(value!) : fallback

/** Props are authoritative individually; prop synchronization never emits user transactions. */
export function usePaginationState(
  props: PaginationStateProps,
  onChange: (page: number, size: number, sizeChanged: boolean) => void
) {
  const internalPage = ref(1)
  const internalSize = ref(10)
  const total = computed(() => Number.isFinite(props.total) ? Math.max(0, Math.floor(props.total!)) : 0)
  const pageSize = computed(() => positiveInteger(props.pageSize ?? internalSize.value, 10))
  const totalPages = computed(() => Math.max(1, pageCountOf(total.value, pageSize.value)))
  const clampPage = (page: number, size = pageSize.value) =>
    clampFirst((positiveInteger(page, 1) - 1) * size, size, total.value) / size + 1
  const current = computed(() => clampPage(props.current ?? internalPage.value))
  const first = computed(() => (current.value - 1) * pageSize.value)
  const range = computed<[number, number]>(() => total.value === 0
    ? [0, 0] : [first.value + 1, Math.min(first.value + pageSize.value, total.value)])

  // Retain the last accepted controlled value if a prop is later removed.
  watch(() => props.pageSize, value => {
    if (value !== undefined) internalSize.value = positiveInteger(value, 10)
  }, { immediate: true, flush: 'sync' })
  watch([() => props.current, total, pageSize], () => {
    internalPage.value = clampPage(props.current ?? internalPage.value)
  }, { immediate: true, flush: 'sync' })

  const change = (requestedPage: number, requestedSize = pageSize.value) => {
    if (props.disabled || !Number.isFinite(requestedPage) || !Number.isFinite(requestedSize) || requestedSize < 1) return
    const size = Math.floor(requestedSize)
    const page = clampPage(requestedPage, size)
    const sizeChanged = size !== pageSize.value
    if (!sizeChanged && page === current.value) return
    if (props.pageSize === undefined) internalSize.value = size
    if (props.current === undefined) internalPage.value = page
    onChange(page, size, sizeChanged)
  }

  return { current, pageSize, total, totalPages, first, range, change }
}
