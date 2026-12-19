/**
 * 底部搜索栏伸缩状态机：
 * collapsed（细条）→ click/hover 展开；pin 固定展开；unpin 或收起按钮回到细条。
 * hover 伸缩带进出延时，touch 设备（hover:none）禁用 hover 行为。
 */
import { computed, getCurrentInstance, onUnmounted, ref } from 'vue'

export type SearchBarMode = 'collapsed' | 'hover' | 'expanded' | 'pinned'

export interface ExpandableSearchBarOptions {
  /** hover 展开延时 ms */
  hoverEnterDelay?: number
  /** hover 离开收起延时 ms */
  hoverLeaveDelay?: number
  /** 是否 touch 设备判定（可注入测试） */
  isTouch?: () => boolean
}

export function useExpandableSearchBar(options: ExpandableSearchBarOptions = {}) {
  const enterDelay = options.hoverEnterDelay ?? 150
  const leaveDelay = options.hoverLeaveDelay ?? 300
  const isTouch = options.isTouch ?? (() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches)

  // 默认展开（对齐原界面常态）；hover 远离仍收缩，图钉固定
  const mode = ref<SearchBarMode>('expanded')
  let enterTimer: ReturnType<typeof setTimeout> | undefined
  let leaveTimer: ReturnType<typeof setTimeout> | undefined

  const expanded = computed(() => mode.value !== 'collapsed')
  const pinned = computed(() => mode.value === 'pinned')

  const clearTimers = () => {
    clearTimeout(enterTimer)
    clearTimeout(leaveTimer)
    enterTimer = undefined
    leaveTimer = undefined
  }

  /** 细条点击：临时展开（离开后收回） */
  function onStripClick(): void {
    if (mode.value === 'collapsed') mode.value = 'expanded'
  }

  /** 栏上点击（如设置区）：展开 */
  function expand(): void {
    clearTimers()
    if (mode.value === 'collapsed') mode.value = 'expanded'
  }

  /** 收起按钮 */
  function collapse(): void {
    clearTimers()
    mode.value = 'collapsed'
  }

  /** 图钉切换 */
  function togglePin(): void {
    clearTimers()
    mode.value = pinned.value ? 'expanded' : 'pinned'
  }

  function onMouseEnter(): void {
    if (isTouch()) return
    clearTimeout(leaveTimer)
    leaveTimer = undefined
    if (mode.value !== 'collapsed') return
    enterTimer = setTimeout(() => {
      if (mode.value === 'collapsed') mode.value = 'hover'
    }, enterDelay)
  }

  function onMouseLeave(): void {
    if (isTouch()) return
    clearTimeout(enterTimer)
    enterTimer = undefined
    if (mode.value === 'hover' || mode.value === 'expanded') {
      leaveTimer = setTimeout(() => {
        if (mode.value === 'hover' || mode.value === 'expanded') mode.value = 'collapsed'
      }, leaveDelay)
    }
  }

  /** 外部强制打开（快捷键） */
  function open(): void {
    clearTimers()
    mode.value = 'expanded'
  }

  if (getCurrentInstance()) onUnmounted(clearTimers)

  return { mode, expanded, pinned, onStripClick, expand, collapse, togglePin, onMouseEnter, onMouseLeave, open }
}
