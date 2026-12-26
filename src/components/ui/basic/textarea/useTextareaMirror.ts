import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export const TEXTAREA_MIRROR_LINE_HEIGHT = 20

export interface TextareaMirrorContext {
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  mainRef: Ref<HTMLElement | undefined>
  getEnabled: () => boolean
  getText: () => string
}

export function useTextareaMirror(ctx: TextareaMirrorContext) {
  const scrollTop = ref(0)
  const scrollLeft = ref(0)
  const editorWidth = ref(0)
  const lineHeights = ref<number[]>([])
  let resizeObserver: ResizeObserver | undefined

  function syncScroll(): void {
    const el = ctx.textareaRef.value
    if (!el) return
    scrollTop.value = el.scrollTop
    scrollLeft.value = el.scrollLeft
  }

  function measureLines(): void {
    const count = ctx.getText().replace(/\r\n?/g, '\n').split('\n').length
    const nodes = ctx.mainRef.value?.querySelectorAll<HTMLElement>('.g-textarea__mirror-line')
    const heights: number[] = []
    for (let i = 0; i < count; i++) {
      const height = nodes && nodes[i] ? nodes[i].offsetHeight : 0
      heights.push(height > 0 ? height : TEXTAREA_MIRROR_LINE_HEIGHT)
    }
    const previous = lineHeights.value
    if (previous.length !== heights.length || heights.some((height, index) => height !== previous[index])) {
      lineHeights.value = heights
    }
  }

  function scheduleLayout(): void {
    void nextTick(() => {
      const el = ctx.textareaRef.value
      if (el) {
        const width = el.clientWidth || 0
        if (width > 0 && width !== editorWidth.value) editorWidth.value = width
      }
      measureLines()
    })
  }

  function handleScroll(): void {
    syncScroll()
  }

  watch(
    () => ctx.getEnabled(),
    enabled => {
      if (enabled) scheduleLayout()
      else {
        scrollTop.value = 0
        scrollLeft.value = 0
        lineHeights.value = []
      }
    }
  )

  watch(
    () => ctx.getText(),
    () => {
      if (ctx.getEnabled()) scheduleLayout()
    }
  )

  onMounted(() => {
    if (!ctx.getEnabled()) return
    scheduleLayout()
    if (typeof ResizeObserver !== 'undefined' && ctx.mainRef.value) {
      resizeObserver = new ResizeObserver(() => {
        const el = ctx.textareaRef.value
        if (el) {
          const width = el.clientWidth || 0
          if (width > 0 && width !== editorWidth.value) {
            editorWidth.value = width
            void nextTick(measureLines)
            return
          }
        }
        measureLines()
      })
      resizeObserver.observe(ctx.mainRef.value)
    }
  })

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
  })

  return { scrollTop, scrollLeft, editorWidth, lineHeights, handleScroll, scheduleLayout }
}
