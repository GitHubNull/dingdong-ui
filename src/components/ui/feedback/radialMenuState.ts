import { computed, markRaw, nextTick, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
import type { Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import { clampCenter, fitScale, menuDiameter, ringRadii } from './radialMenuGeometry'
import { useRadialMenuKeyboard, type RadialFocus } from './radialMenuKeyboard'
import type { RadialMenuItem, RadialMenuPoint } from '../types'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'

export interface RadialMenuProps {
  items: RadialMenuItem[]
  density?: ControlDensity
  hubItem?: RadialMenuItem
  visible?: boolean
  maxRings?: number
  hubRadius?: number
  ringWidth?: number
  ringGap?: number
  closeOnSelect?: boolean
  zIndex?: number
  /** 禁用右键触发（宿主接管右键菜单时使用） */
  disabled?: boolean
}

export type RadialMenuEmit = {
  (event: 'update:visible', visible: boolean): void
  (event: 'open', point: RadialMenuPoint): void
  (event: 'close'): void
  (event: 'select', item: RadialMenuItem, path: RadialMenuItem[]): void
  (event: 'hub-select', item: RadialMenuItem): void
  (event: 'ring-change', count: number): void
}

export function useRadialMenuState(props: RadialMenuProps, emit: RadialMenuEmit) {
  const { t } = useI18n()
  const { tokens, densityStyle } = useDensity(() => props.density, 'control', 'g-radial-menu')
  const hubRadius = computed(() => props.hubRadius ?? tokens.value?.minHeight ?? 44)
  const ringGap = computed(() => props.ringGap ?? tokens.value?.gap ?? 2)
  const ringWidth = computed(() => props.ringWidth ?? (tokens.value
    ? tokens.value.minHeight! + 2 * tokens.value.gap! : 56))
  const triggerRef = ref<HTMLElement>()
  const panelRef = ref<HTMLElement>()
  const hubRef = ref<HTMLButtonElement>()
  const innerVisible = ref(false)
  const openPoint = ref<RadialMenuPoint>({ x: 0, y: 0 })
  const chain = ref<number[]>([])
  const hover = ref<RadialFocus | null>(null)
  const focusState = ref<RadialFocus | null>(null)
  const hubHover = ref(false)
  const hubFocused = ref(false)
  const viewport = ref({
    width: typeof window === 'undefined' ? 0 : window.innerWidth,
    height: typeof window === 'undefined' ? 0 : window.innerHeight
  })
  let restoreTarget: Element | null = null
  let pendingPoint: RadialMenuPoint | null = null
  let listening = false

  const maxRings = computed(() => {
    const value = Number.isFinite(props.maxRings) ? Math.floor(props.maxRings!) : 5
    return Math.min(5, Math.max(1, value))
  })
  const visibleRingCount = computed(() => Math.min(chain.value.length + 1, maxRings.value))
  const diameter = computed(() =>
    menuDiameter(visibleRingCount.value, hubRadius.value, ringWidth.value, ringGap.value))
  const scale = computed(() => fitScale(diameter.value, viewport.value.width, viewport.value.height))
  const layout = computed(() => clampCenter(
    openPoint.value.x, openPoint.value.y, diameter.value, scale.value,
    viewport.value.width, viewport.value.height
  ))
  const anchorStyle = computed(() => ({
    ...densityStyle.value,
    left: `${layout.value.x}px`, top: `${layout.value.y}px`, zIndex: props.zIndex
  }))
  const fitStyle = computed(() => ({
    width: `${diameter.value}px`, height: `${diameter.value}px`,
    marginLeft: `${-diameter.value / 2}px`, marginTop: `${-diameter.value / 2}px`,
    transform: `scale(${scale.value})`, transformOrigin: 'center center'
  }))
  const rings = computed(() => {
    const result: { level: number; items: RadialMenuItem[]; activeIndex: number | null; inner: number; outer: number }[] = []
    let items = props.items
    for (let level = 1; level <= visibleRingCount.value; level++) {
      const selected = chain.value[level - 1]
      const activeIndex = selected !== undefined && selected < items.length ? selected : null
      const radii = ringRadii(level, hubRadius.value, ringWidth.value, ringGap.value)
      result.push({ level, items, activeIndex, ...radii })
      if (selected === undefined) break
      const next = items[selected]?.children
      if (!next?.length) break
      items = next
    }
    return result
  })
  const activeEntry = computed(() => {
    const entry = hover.value ?? focusState.value
    if (!entry || entry.level > visibleRingCount.value) return null
    const item = itemsAtLevel(entry.level)[entry.index]
    return item ? { ...entry, item } : null
  })
  const centerText = computed(() => {
    if ((hubHover.value || hubFocused.value) && props.hubItem) return props.hubItem.label
    if (activeEntry.value) return activeEntry.value.item.label
    if (!props.hubItem && props.items.length === 0) return t('ui.radialMenu.empty')
    return ''
  })
  const hubAriaLabel = computed(() => props.hubItem?.label ??
    (chain.value.length > 0 ? t('ui.radialMenu.back') : t('ui.radialMenu.close')))
  const hubIcon = computed<Component | null>(() => {
    const icon = props.hubItem?.icon
    return !icon ? null : typeof icon === 'string' ? resolveFasIcon(icon) : markRaw(toRaw(icon))
  })

  function itemsAtLevel(level: number): RadialMenuItem[] {
    let items = props.items
    for (let current = 1; current < level; current++) {
      const selected = chain.value[current - 1]
      if (selected === undefined) return []
      const next = items[selected]?.children
      if (!next?.length) return []
      items = next
    }
    return items
  }

  function resolveNode(level: number, index: number) {
    const path: RadialMenuItem[] = []
    let items = props.items
    for (let current = 1; current < level; current++) {
      const selected = chain.value[current - 1]
      if (selected === undefined) return null
      const parent = items[selected]
      if (!parent) return null
      path.push(parent)
      items = parent.children ?? []
    }
    const item = items[index]
    return item ? { item, path: [...path, item] } : null
  }

  function resolvePoint(x?: number, y?: number): RadialMenuPoint {
    if (typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) return { x, y }
    const rect = triggerRef.value?.getBoundingClientRect()
    if (rect && rect.width > 0 && rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    if (typeof window === 'undefined') return { x: 0, y: 0 }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  }

  function updateViewport() {
    if (typeof window !== 'undefined') viewport.value = { width: window.innerWidth, height: window.innerHeight }
  }

  function performOpen(point: RadialMenuPoint, emitUpdate: boolean) {
    const wasClosed = !innerVisible.value
    const previousDepth = visibleRingCount.value
    chain.value = []
    hover.value = null
    focusState.value = null
    hubHover.value = false
    hubFocused.value = false
    openPoint.value = point
    if (wasClosed) {
      restoreTarget = typeof document === 'undefined' ? null : document.activeElement
      updateViewport()
    }
    innerVisible.value = true
    addListeners()
    emit('open', point)
    if (emitUpdate) emit('update:visible', true)
    if (wasClosed || previousDepth !== 1) emit('ring-change', 1)
    nextTick(() => panelRef.value?.focus())
  }

  function requestOpen(point: RadialMenuPoint) {
    pendingPoint = point
    if (props.visible !== undefined) {
      emit('update:visible', true)
      return
    }
    performOpen(point, true)
  }

  function open(x?: number, y?: number) {
    if (typeof window !== 'undefined') requestOpen(resolvePoint(x, y))
  }

  function performClose(silentUpdate: boolean) {
    if (!innerVisible.value) return
    innerVisible.value = false
    removeListeners()
    hover.value = null
    focusState.value = null
    hubHover.value = false
    hubFocused.value = false
    if (!silentUpdate) emit('update:visible', false)
    emit('close')
    const target = restoreTarget
    restoreTarget = null
    nextTick(() => {
      if (target instanceof HTMLElement && target.isConnected) target.focus()
    })
  }

  function requestClose() {
    if (props.visible !== undefined) {
      if (props.visible !== false) emit('update:visible', false)
      return
    }
    performClose(false)
  }

  function addListeners() {
    if (listening || typeof window === 'undefined') return
    listening = true
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('contextmenu', handleDocumentContextMenu, true)
    document.addEventListener('keydown', handleDocumentKeydown)
    window.addEventListener('resize', updateViewport)
    window.addEventListener('scroll', requestClose, true)
  }

  function removeListeners() {
    if (!listening || typeof window === 'undefined') return
    listening = false
    document.removeEventListener('pointerdown', handlePointerDown, true)
    document.removeEventListener('contextmenu', handleDocumentContextMenu, true)
    document.removeEventListener('keydown', handleDocumentKeydown)
    window.removeEventListener('resize', updateViewport)
    window.removeEventListener('scroll', requestClose, true)
  }

  function handleTriggerContextMenu(event: MouseEvent) {
    requestOpen({ x: event.clientX, y: event.clientY })
  }
  function handlePointerDown(event: Event) {
    const target = event.target as Node | null
    if (!target || panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return
    requestClose()
  }
  function handleDocumentContextMenu(event: MouseEvent) {
    const target = event.target as Node | null
    if (!target) return
    if (panelRef.value?.contains(target)) {
      event.preventDefault()
      return
    }
    if (!triggerRef.value?.contains(target)) requestClose()
  }
  function handleDocumentKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.defaultPrevented) requestClose()
  }
  function handleRingHover(level: number, index: number) { hover.value = { level, index } }
  function handlePanelLeave() {
    hover.value = null
    hubHover.value = false
  }

  function handleSectorSelect(level: number, index: number, viaKeyboard = false) {
    if (level > visibleRingCount.value) return
    const node = resolveNode(level, index)
    if (!node || node.path.some(item => item.disabled)) return
    const { item } = node
    const children = item.children
    if (children?.length && level < maxRings.value) {
      if (chain.value[level - 1] === index) {
        chain.value = chain.value.slice(0, level - 1)
        focusState.value = { level, index }
        emit('ring-change', visibleRingCount.value)
        if (viaKeyboard) focusSector(focusState.value)
        return
      }
      chain.value = [...chain.value.slice(0, level - 1), index]
      const childIndex = children.findIndex(child => !child.disabled)
      focusState.value = childIndex >= 0 ? { level: level + 1, index: childIndex } : { level, index }
      emit('ring-change', visibleRingCount.value)
      if (viaKeyboard) focusSector(focusState.value)
      return
    }
    emit('select', item, node.path)
    try { item.command?.() } finally { if (props.closeOnSelect) requestClose() }
  }

  function handleHubClick() {
    const item = props.hubItem
    if (item) {
      if (item.disabled) return
      emit('hub-select', item)
      try { item.command?.() } finally { if (props.closeOnSelect) requestClose() }
      return
    }
    if (chain.value.length > 0) goBack()
    else requestClose()
  }
  function handleHubEnter() {
    hubHover.value = true
    hover.value = null
  }
  function handleHubLeave() { hubHover.value = false }
  function handleHubFocus() { hubFocused.value = true }
  function handleHubBlur() { hubFocused.value = false }

  function goBack() {
    if (chain.value.length === 0) {
      requestClose()
      return
    }
    const removedIndex = chain.value[chain.value.length - 1]
    const removedLevel = chain.value.length
    chain.value = chain.value.slice(0, -1)
    focusState.value = { level: removedLevel, index: removedIndex }
    emit('ring-change', visibleRingCount.value)
    focusSector(focusState.value)
  }

  const { focusSector, handlePanelKeydown } = useRadialMenuKeyboard({
    panelRef, hubRef, hubFocused, focusState, visibleRingCount, itemsAtLevel,
    requestClose, handleHubClick, handleSectorSelect, goBack
  })

  function pruneChain() {
    const next: number[] = []
    let items = props.items
    for (let position = 0; position < chain.value.length; position++) {
      if (position >= maxRings.value - 1) break
      const index = chain.value[position]
      const item = items[index]
      if (item?.disabled || !item?.children?.length) break
      next.push(index)
      items = item.children
    }
    if (next.length !== chain.value.length) {
      chain.value = next
      if (innerVisible.value) emit('ring-change', visibleRingCount.value)
    }
  }

  watch(() => props.visible, value => {
    if (value === undefined) return
    if (value) {
      if (!innerVisible.value) {
        const point = pendingPoint ?? resolvePoint()
        pendingPoint = null
        performOpen(point, false)
      }
    } else if (innerVisible.value) performClose(true)
  })
  watch(() => props.items, pruneChain, { deep: true })
  watch(maxRings, pruneChain)
  onMounted(() => {
    updateViewport()
    if (props.visible === true && !innerVisible.value) performOpen(resolvePoint(), false)
  })
  onUnmounted(removeListeners)

  return {
    t, densityStyle, hubRadius, triggerRef, panelRef, hubRef, innerVisible, anchorStyle, fitStyle, rings,
    diameter, maxRings, hover, focusState, hubAriaLabel, activeEntry, centerText,
    visibleRingCount, hubIcon, handlePanelKeydown, handlePanelLeave, handleRingHover,
    handleSectorSelect, handleHubClick, handleHubEnter, handleHubLeave, handleHubFocus,
    handleHubBlur, handleTriggerContextMenu, open, close: requestClose
  }
}
