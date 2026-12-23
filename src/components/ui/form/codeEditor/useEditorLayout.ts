import { computed, nextTick, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export interface EditorLayoutContext {
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  mainRef: Ref<HTMLElement | undefined>
  getAutoResize: () => boolean
  getFill: () => boolean
  getMinHeight: () => string
  getMaxHeight: () => string
  getLineHeight: () => number
  getFontSize: () => number
  getSoftWrap: () => boolean
  getRulerColumn: () => number
  getLineCount: () => number
}

export function useEditorLayout(ctx: EditorLayoutContext) {
  const scrollTop = ref(0)
  const scrollLeft = ref(0)
  const editorWidth = ref(0)
  const contentHeight = ref(0)
  const viewportHeight = ref(0)
  const measuredHeights = ref<number[]>([])
  let resizeObserver: ResizeObserver | undefined

  function syncDimensions(): void {
    const el = ctx.textareaRef.value
    if (!el) return
    const nextScrollHeight = el.scrollHeight || 0
    const nextClientHeight = el.clientHeight || 0
    if (nextScrollHeight !== contentHeight.value) contentHeight.value = nextScrollHeight
    if (nextClientHeight !== viewportHeight.value) viewportHeight.value = nextClientHeight
  }

  function autoResizeTextarea(): void {
    const el = ctx.textareaRef.value
    if (!el) return
    if (!ctx.getAutoResize() || ctx.getFill()) {
      el.style.height = ''
      syncDimensions()
      return
    }
    el.style.height = 'auto'
    let newHeight = el.scrollHeight
    const minHeight = Number.parseInt(ctx.getMinHeight() || '', 10)
    if (Number.isFinite(minHeight)) newHeight = Math.max(newHeight, minHeight)
    const maxHeight = Number.parseInt(ctx.getMaxHeight() || '', 10)
    if (Number.isFinite(maxHeight)) newHeight = Math.min(newHeight, maxHeight)
    el.style.height = `${newHeight}px`
    syncDimensions()
  }

  function measureLines(): void {
    const count = ctx.getLineCount()
    const nodes = ctx.mainRef.value?.querySelectorAll<HTMLElement>('.gce-hl__line')
    const base = ctx.getLineHeight()
    const heights: number[] = []
    for (let i = 0; i < count; i++) {
      const height = nodes && nodes[i] ? nodes[i].offsetHeight : 0
      heights.push(height > 0 ? height : base)
    }
    const previous = measuredHeights.value
    if (previous.length !== heights.length || heights.some((height, index) => height !== previous[index])) {
      measuredHeights.value = heights
    }
  }

  function syncEditorWidth(): void {
    const width = ctx.textareaRef.value?.clientWidth || 0
    if (width > 0 && width !== editorWidth.value) editorWidth.value = width
  }

  function syncScroll(): void {
    const el = ctx.textareaRef.value
    if (!el) return
    scrollTop.value = el.scrollTop
    scrollLeft.value = el.scrollLeft
  }

  function handleScroll(): void {
    syncScroll()
  }

  function scheduleLayout(): void {
    void nextTick(() => {
      autoResizeTextarea()
      const previousWidth = editorWidth.value
      syncEditorWidth()
      if (editorWidth.value !== previousWidth) void nextTick(measureLines)
      else measureLines()
      syncDimensions()
    })
  }

  function scrollRangeIntoView(offset: number): void {
    const el = ctx.textareaRef.value
    if (!el) return
    const text = el.value
    const before = text.slice(0, offset)
    const lineIndex = before.split('\n').length - 1
    const column = before.length - (before.lastIndexOf('\n') + 1)
    const heights = measuredHeights.value
    let lineTop = 0
    for (let i = 0; i < lineIndex; i++) lineTop += heights[i] || ctx.getLineHeight()
    const lineHeight = heights[lineIndex] || ctx.getLineHeight()
    const viewHeight = el.clientHeight
    if (viewHeight > 0) {
      if (lineTop < el.scrollTop) el.scrollTop = lineTop
      else if (lineTop + lineHeight > el.scrollTop + viewHeight) el.scrollTop = lineTop + lineHeight - viewHeight
    }
    if (!ctx.getSoftWrap()) {
      const charWidth = ctx.getFontSize() * 0.6
      const x = column * charWidth
      const viewWidth = el.clientWidth
      if (viewWidth > 0) {
        if (x < el.scrollLeft) el.scrollLeft = Math.max(0, x - charWidth * 2)
        else if (x > el.scrollLeft + viewWidth) el.scrollLeft = x - viewWidth + charWidth * 4
      }
    }
    syncScroll()
  }

  const rulerStyle = computed(() => ({
    left: `calc(var(--gce-pad-x) + ${ctx.getRulerColumn()}ch - ${scrollLeft.value}px)`
  }))

  onMounted(() => {
    autoResizeTextarea()
    syncEditorWidth()
    measureLines()
    syncDimensions()
    if (typeof ResizeObserver !== 'undefined' && ctx.mainRef.value) {
      resizeObserver = new ResizeObserver(() => {
        const previousWidth = editorWidth.value
        syncEditorWidth()
        if (editorWidth.value !== previousWidth) void nextTick(measureLines)
        autoResizeTextarea()
        syncDimensions()
      })
      resizeObserver.observe(ctx.mainRef.value)
    }
  })

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
  })

  return {
    scrollTop,
    scrollLeft,
    editorWidth,
    contentHeight,
    viewportHeight,
    measuredHeights,
    syncDimensions,
    autoResizeTextarea,
    measureLines,
    syncEditorWidth,
    syncScroll,
    handleScroll,
    scheduleLayout,
    scrollRangeIntoView,
    rulerStyle
  }
}
