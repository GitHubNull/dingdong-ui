<template>
  <div
    ref="triggerRef"
    v-bind="$attrs"
    class="g-radial-menu inline-block"
    tabindex="-1"
    @contextmenu.prevent="handleTriggerContextMenu"
  >
    <slot></slot>
  </div>

  <Teleport to="body">
    <div v-if="innerVisible" class="g-radial-menu__anchor fixed" :style="anchorStyle">
      <div class="g-radial-menu__fit absolute" :style="fitStyle">
        <div
          ref="panelRef"
          class="g-radial-menu__panel relative h-full w-full rounded-full bg-white shadow-[0_12px_40px_rgba(0,0,0,0.18)] outline-none"
          role="menu"
          :aria-label="t('ui.radialMenu.menu')"
          tabindex="-1"
          @keydown="handlePanelKeydown"
          @mouseleave="handlePanelLeave"
          @contextmenu.prevent
        >
          <RadialMenuRing
            v-for="ring in rings"
            :key="ring.level"
            :items="ring.items"
            :level="ring.level"
            :diameter="diameter"
            :inner-radius="ring.inner"
            :outer-radius="ring.outer"
            :max-rings="maxRings"
            :active-index="ring.activeIndex"
            :hover-index="hover && hover.level === ring.level ? hover.index : null"
            :focus-index="focusState && focusState.level === ring.level ? focusState.index : null"
            @hover="handleRingHover(ring.level, $event)"
            @select="handleSectorSelect(ring.level, $event)"
          >
            <template v-if="$slots.item" #item="scope">
              <slot name="item" v-bind="scope" />
            </template>
          </RadialMenuRing>

          <button
            ref="hubRef"
            type="button"
            class="g-radial-menu__hub absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white px-2 outline-none"
            :class="hubItem?.disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
            :style="{ width: `${hubRadius * 2}px`, height: `${hubRadius * 2}px` }"
            :aria-label="hubAriaLabel"
            :aria-disabled="hubItem?.disabled || undefined"
            @click="handleHubClick"
            @mouseenter="handleHubEnter"
            @mouseleave="handleHubLeave"
            @focus="handleHubFocus"
            @blur="handleHubBlur"
          >
            <slot
              name="center"
              :item="activeEntry?.item ?? null"
              :label="centerText"
              :level="visibleRingCount"
              :hubItem="hubItem ?? null"
            >
              <span
                v-if="centerText"
                class="g-radial-menu__hub-label truncate text-xs font-medium text-gray-700"
              >{{ centerText }}</span>
              <component
                :is="hubIcon"
                v-else-if="hubIcon"
                size="20"
                class="g-radial-menu__hub-icon"
                :class="hubItem?.disabled ? 'text-gray-300' : 'text-gray-700'"
                aria-hidden="true"
              />
              <span
                v-else
                class="g-radial-menu__hub-dot h-2 w-2 rounded-full bg-gray-400"
                aria-hidden="true"
              ></span>
            </slot>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, markRaw, nextTick, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
import type { Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import RadialMenuRing from './RadialMenuRing.vue'
import { clampCenter, fitScale, menuDiameter, ringRadii } from './radialMenuGeometry'
import type { RadialMenuIcon, RadialMenuItem, RadialMenuPoint } from '../types'

interface Props {
  items: RadialMenuItem[]
  hubItem?: RadialMenuItem
  visible?: boolean
  maxRings?: number
  hubRadius?: number
  ringWidth?: number
  ringGap?: number
  closeOnSelect?: boolean
  zIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  // Boolean 缺省会被 Vue 转型为 false，这里显式声明 undefined 以区分非受控模式
  visible: undefined,
  maxRings: 5,
  hubRadius: 44,
  ringWidth: 56,
  ringGap: 2,
  closeOnSelect: true,
  zIndex: 2600
})

const emit = defineEmits<{
  'update:visible': [visible: boolean]
  open: [point: RadialMenuPoint]
  close: []
  select: [item: RadialMenuItem, path: RadialMenuItem[]]
  'hub-select': [item: RadialMenuItem]
  'ring-change': [visibleRings: number]
}>()

const { t } = useI18n()

defineOptions({ inheritAttrs: false })

const triggerRef = ref<HTMLElement>()
const panelRef = ref<HTMLElement>()
const hubRef = ref<HTMLButtonElement>()

const innerVisible = ref(false)
const openPoint = ref<RadialMenuPoint>({ x: 0, y: 0 })
const chain = ref<number[]>([])
const hover = ref<{ level: number; index: number } | null>(null)
const focusState = ref<{ level: number; index: number } | null>(null)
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
  const value = Number.isFinite(props.maxRings) ? Math.floor(props.maxRings) : 5
  return Math.min(5, Math.max(1, value))
})

const visibleRingCount = computed(() => Math.min(chain.value.length + 1, maxRings.value))

const diameter = computed(() =>
  menuDiameter(visibleRingCount.value, props.hubRadius, props.ringWidth, props.ringGap)
)

const scale = computed(() => fitScale(diameter.value, viewport.value.width, viewport.value.height))

const layout = computed(() =>
  clampCenter(
    openPoint.value.x,
    openPoint.value.y,
    diameter.value,
    scale.value,
    viewport.value.width,
    viewport.value.height
  )
)

const anchorStyle = computed(() => ({
  left: `${layout.value.x}px`,
  top: `${layout.value.y}px`,
  zIndex: props.zIndex
}))

const fitStyle = computed(() => ({
  width: `${diameter.value}px`,
  height: `${diameter.value}px`,
  marginLeft: `${-diameter.value / 2}px`,
  marginTop: `${-diameter.value / 2}px`,
  transform: `scale(${scale.value})`,
  transformOrigin: 'center center'
}))

interface RingDescriptor {
  level: number
  items: RadialMenuItem[]
  activeIndex: number | null
  inner: number
  outer: number
}

const rings = computed<RingDescriptor[]>(() => {
  const result: RingDescriptor[] = []
  let items = props.items
  for (let level = 1; level <= visibleRingCount.value; level++) {
    const selected = chain.value[level - 1]
    const activeIndex = selected !== undefined && selected < items.length ? selected : null
    const radii = ringRadii(level, props.hubRadius, props.ringWidth, props.ringGap)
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
  if (!entry) return null
  if (entry.level > visibleRingCount.value) return null
  const item = itemsAtLevel(entry.level)[entry.index]
  if (!item) return null
  return { ...entry, item }
})

const centerText = computed(() => {
  if ((hubHover.value || hubFocused.value) && props.hubItem) return props.hubItem.label
  if (activeEntry.value) return activeEntry.value.item.label
  if (!props.hubItem && props.items.length === 0) return t('ui.radialMenu.empty')
  return ''
})

const hubAriaLabel = computed(() => {
  if (props.hubItem) return props.hubItem.label
  return chain.value.length > 0 ? t('ui.radialMenu.back') : t('ui.radialMenu.close')
})

const hubIcon = computed<Component | null>(() =>
  props.hubItem?.icon ? resolveIcon(props.hubItem.icon) : null
)

function resolveIcon(icon?: RadialMenuIcon): Component | null {
  if (!icon) return null
  if (typeof icon === 'string') return resolveFasIcon(icon)
  return markRaw(toRaw(icon))
}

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

function resolveNode(level: number, index: number): { item: RadialMenuItem; path: RadialMenuItem[] } | null {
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
  if (!item) return null
  return { item, path: [...path, item] }
}

function firstEnabledIndex(items: RadialMenuItem[]): number {
  return items.findIndex((item) => !item.disabled)
}

function resolvePoint(x?: number, y?: number): RadialMenuPoint {
  if (typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) {
    return { x, y }
  }
  const rect = triggerRef.value?.getBoundingClientRect()
  if (rect && rect.width > 0 && rect.height > 0) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }
  if (typeof window === 'undefined') return { x: 0, y: 0 }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

function updateViewport() {
  if (typeof window === 'undefined') return
  viewport.value = { width: window.innerWidth, height: window.innerHeight }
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
  nextTick(() => {
    panelRef.value?.focus()
  })
}

function isControlled() {
  return props.visible !== undefined
}

function requestOpen(point: RadialMenuPoint) {
  pendingPoint = point
  if (isControlled()) {
    emit('update:visible', true)
    return
  }
  performOpen(point, true)
}

function open(x?: number, y?: number) {
  if (typeof window === 'undefined') return
  requestOpen(resolvePoint(x, y))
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

function close() {
  requestClose()
}

function requestClose() {
  if (isControlled()) {
    if (props.visible === false) return
    emit('update:visible', false)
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
  window.addEventListener('resize', handleResize)
  window.addEventListener('scroll', handleScroll, true)
}

function removeListeners() {
  if (!listening || typeof window === 'undefined') return
  listening = false
  document.removeEventListener('pointerdown', handlePointerDown, true)
  document.removeEventListener('contextmenu', handleDocumentContextMenu, true)
  document.removeEventListener('keydown', handleDocumentKeydown)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('scroll', handleScroll, true)
}

function handleTriggerContextMenu(event: MouseEvent) {
  requestOpen({ x: event.clientX, y: event.clientY })
}

function handlePointerDown(event: Event) {
  const target = event.target as Node | null
  if (!target) return
  if (panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return
  requestClose()
}

function handleDocumentContextMenu(event: MouseEvent) {
  const target = event.target as Node | null
  if (!target) return
  if (panelRef.value?.contains(target)) {
    event.preventDefault()
    return
  }
  if (triggerRef.value?.contains(target)) return
  requestClose()
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') requestClose()
}

function handleResize() {
  updateViewport()
}

function handleScroll() {
  requestClose()
}

function handleRingHover(level: number, index: number) {
  hover.value = { level, index }
}

function handlePanelLeave() {
  hover.value = null
  hubHover.value = false
}

function handleSectorSelect(level: number, index: number, viaKeyboard = false) {
  const node = resolveNode(level, index)
  if (!node || node.item.disabled) return
  const item = node.item
  const children = item.children
  const expandable = !!children?.length && level < maxRings.value
  if (expandable) {
    const selected = chain.value[level - 1]
    if (selected === index) {
      chain.value = chain.value.slice(0, level - 1)
      focusState.value = { level, index }
      emit('ring-change', visibleRingCount.value)
      if (viaKeyboard) focusSector(focusState.value)
      return
    }
    chain.value = [...chain.value.slice(0, level - 1), index]
    const childIndex = firstEnabledIndex(children!)
    focusState.value = childIndex >= 0 ? { level: level + 1, index: childIndex } : { level, index }
    emit('ring-change', visibleRingCount.value)
    // 鼠标点击不抢占 DOM 焦点，避免外环出现整圈键盘聚焦描边
    if (viaKeyboard) focusSector(focusState.value)
    return
  }
  emit('select', item, node.path)
  try {
    item.command?.()
  } finally {
    if (props.closeOnSelect) requestClose()
  }
}

function handleHubClick() {
  const item = props.hubItem
  if (item) {
    if (item.disabled) return
    emit('hub-select', item)
    try {
      item.command?.()
    } finally {
      if (props.closeOnSelect) requestClose()
    }
    return
  }
  if (chain.value.length > 0) {
    goBack()
  } else {
    requestClose()
  }
}

function handleHubEnter() {
  hubHover.value = true
  hover.value = null
}

function handleHubLeave() {
  hubHover.value = false
}

function handleHubFocus() {
  hubFocused.value = true
}

function handleHubBlur() {
  hubFocused.value = false
}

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

function moveActive(direction: 1 | -1) {
  hubFocused.value = false
  const level = visibleRingCount.value
  const items = itemsAtLevel(level)
  const enabled = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0)
  if (!enabled.length) return
  const current =
    focusState.value?.level === level ? enabled.indexOf(focusState.value.index) : -1
  const nextPosition =
    current === -1
      ? direction === 1
        ? 0
        : enabled.length - 1
      : (current + direction + enabled.length) % enabled.length
  focusState.value = { level, index: enabled[nextPosition] }
  focusSector(focusState.value)
}

function focusHub() {
  hubFocused.value = true
  focusState.value = null
  nextTick(() => {
    try {
      hubRef.value?.focus()
    } catch {
      // happy-dom 不支持部分聚焦场景
    }
  })
}

function focusSector(entry: { level: number; index: number } | null) {
  if (!entry) return
  nextTick(() => {
    const selector = `[data-radial-sector="${entry.level}-${entry.index}"]`
    const element = panelRef.value?.querySelector<SVGPathElement>(selector)
    try {
      element?.focus()
    } catch {
      // happy-dom 不支持部分聚焦场景
    }
  })
}

function handlePanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Tab') {
    requestClose()
    return
  }
  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      requestClose()
      return
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault()
      moveActive(1)
      return
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault()
      moveActive(-1)
      return
    case 'Enter':
    case ' ':
      if (event.target === hubRef.value) return
      event.preventDefault()
      if (hubFocused.value) {
        handleHubClick()
      } else if (focusState.value) {
        handleSectorSelect(focusState.value.level, focusState.value.index, true)
      }
      return
    case 'Backspace':
      event.preventDefault()
      goBack()
      return
    case 'Home':
      event.preventDefault()
      focusHub()
      return
    default:
      return
  }
}

function pruneChain() {
  const next: number[] = []
  let items = props.items
  for (let position = 0; position < chain.value.length; position++) {
    if (position >= maxRings.value - 1) break
    const index = chain.value[position]
    const item = items[index]
    if (!item?.children?.length) break
    next.push(index)
    items = item.children
  }
  if (next.length !== chain.value.length) {
    chain.value = next
    if (innerVisible.value) emit('ring-change', visibleRingCount.value)
  }
}

watch(
  () => props.visible,
  (value) => {
    if (value === undefined) return
    if (value) {
      if (!innerVisible.value) {
        const point = pendingPoint ?? resolvePoint()
        pendingPoint = null
        performOpen(point, false)
      }
    } else if (innerVisible.value) {
      performClose(true)
    }
  }
)

watch(() => props.items, pruneChain, { deep: true })
watch(maxRings, pruneChain)

onMounted(() => {
  updateViewport()
  if (props.visible === true && !innerVisible.value) performOpen(resolvePoint(), false)
})

onUnmounted(() => {
  removeListeners()
})

defineExpose({ open, close })
</script>

<style scoped>
.g-radial-menu__panel {
  animation: radial-pop-in 150ms ease-out;
}

@keyframes radial-pop-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>