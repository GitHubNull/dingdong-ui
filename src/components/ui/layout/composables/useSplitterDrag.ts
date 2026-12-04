import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

export interface SplitterDragOptions {
  layout: 'horizontal' | 'vertical'
  split: number
  minSize: number
  maxSize?: number
  disabled: boolean
  persistent: boolean
  persistentKey: string
  responsive: boolean
  breakpoint: number
}

export type SplitterEmit = {
  (e: 'update:split', value: number): void
  (e: 'resize-start'): void
  (e: 'resize-end', split: number): void
  (e: 'resize', split: number): void
}

/**
 * Pointer/touch drag, size constraints and localStorage persistence for GSplitter.
 * Kept free of layout-JSX concerns so the SFC only renders styles and classes.
 */
export function useSplitterDrag(
  props: SplitterDragOptions,
  splitterRef: Ref<HTMLElement | undefined>,
  emit: SplitterEmit
) {
  const currentSplit = ref(props.split)
  const isResizing = ref(false)
  let previousUserSelect = ''
  const isSmallScreen = ref(false)
  watch(() => props.split, value => { currentSplit.value = value })

  const handleResize = (event: MouseEvent | TouchEvent) => {
    if (!isResizing.value || !splitterRef.value) return

    const rect = splitterRef.value.getBoundingClientRect()
    let percentage: number

    if (props.layout === 'vertical') {
      const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY
      percentage = ((clientY - rect.top) / rect.height) * 100
    } else {
      const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX
      percentage = ((clientX - rect.left) / rect.width) * 100
    }

    // Apply constraints
    const size = props.layout === 'vertical' ? rect.height : rect.width
    if (!Number.isFinite(size) || size <= 0 || !Number.isFinite(percentage)) return
    const minPercent = Math.min(50, Math.max(0, (props.minSize / size) * 100))
    const maxPercent = props.maxSize !== undefined && Number.isFinite(props.maxSize)
      ? Math.max(minPercent, Math.min(100 - minPercent, (props.maxSize / size) * 100))
      : 100 - minPercent

    percentage = Math.max(minPercent, Math.min(maxPercent, percentage))

    currentSplit.value = percentage
    emit('update:split', percentage)
    emit('resize', percentage)

    saveSplitToStorage(percentage)
  }

  const stopResize = () => {
    if (!isResizing.value) return

    isResizing.value = false

    document.removeEventListener('mousemove', handleResize)
    document.removeEventListener('mouseup', stopResize)
    document.removeEventListener('touchmove', handleResize)
    document.removeEventListener('touchend', stopResize)

    document.body.style.userSelect = previousUserSelect

    emit('resize-end', currentSplit.value)
  }

  const startResize = (event: MouseEvent | TouchEvent) => {
    if (props.disabled || isSmallScreen.value || isResizing.value) return

    event.preventDefault()
    previousUserSelect = document.body.style.userSelect
    isResizing.value = true
    emit('resize-start')

    document.addEventListener('mousemove', handleResize)
    document.addEventListener('mouseup', stopResize)
    document.addEventListener('touchmove', handleResize)
    document.addEventListener('touchend', stopResize)

    // Prevent text selection
    document.body.style.userSelect = 'none'
  }

  const checkScreenSize = () => {
    isSmallScreen.value = props.responsive && window.innerWidth < props.breakpoint
  }
  watch(() => [props.responsive, props.breakpoint], checkScreenSize)

  const loadSplitFromStorage = () => {
    if (props.persistent && props.persistentKey) {
      try {
        const stored = localStorage.getItem(props.persistentKey)
        if (stored !== null && stored.trim()) {
          const value = Number(stored)
          if (Number.isFinite(value) && value >= 0 && value <= 100) return value
        }
      } catch (error) {
        console.warn('Failed to load split from localStorage:', error)
      }
    }
    return props.split
  }

  const saveSplitToStorage = (split: number) => {
    if (props.persistent && props.persistentKey) {
      try {
        localStorage.setItem(props.persistentKey, split.toString())
      } catch (error) {
        console.warn('Failed to save split to localStorage:', error)
      }
    }
  }

  watch(() => [props.persistent, props.persistentKey], () => {
    currentSplit.value = loadSplitFromStorage()
  })

  onMounted(() => {
    currentSplit.value = loadSplitFromStorage()

    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
  })

  onUnmounted(() => {
    if (isResizing.value) document.body.style.userSelect = previousUserSelect
    document.removeEventListener('mousemove', handleResize)
    document.removeEventListener('mouseup', stopResize)
    document.removeEventListener('touchmove', handleResize)
    document.removeEventListener('touchend', stopResize)

    window.removeEventListener('resize', checkScreenSize)
  })

  return {
    currentSplit,
    isResizing,
    isSmallScreen,
    startResize,
    stopResize
  }
}
