<template>
  <div ref="rootEl" class="g-speeddial" :class="rootClasses" :style="rootStyle">
    <div
      v-if="mask && isVisible"
      class="g-speeddial__mask"
      :class="maskClass as any"
      :style="maskStyle as any"
      @click="hide()"
    />
    <button
      ref="buttonEl"
      type="button"
      class="g-speeddial__button"
      :class="buttonClass as any"
      :disabled="disabled"
      :aria-label="ariaLabelledby ? undefined : (ariaLabel ?? t('ui.speedDial.label'))"
      :aria-labelledby="ariaLabelledby"
      :aria-expanded="isVisible"
      aria-haspopup="menu"
      v-bind="buttonProps"
      @click="toggle"
      @keydown="onButtonKeydown"
    >
      <slot name="button" :visible="isVisible">
        <component
          :is="mainIcon"
          v-if="mainIcon"
          class="g-speeddial__button-icon"
          :class="{ 'g-speeddial__button-icon--rotate': rotateAnimation && isVisible }"
          size="20"
        />
        <i
          v-else
          class="g-speeddial__button-icon"
          :class="[isVisible ? hideIcon : showIcon, { 'g-speeddial__button-icon--rotate': rotateAnimation && isVisible }]"
        />
      </slot>
    </button>
    <ul
      ref="menuEl"
      class="g-speeddial__menu"
      :class="{ 'g-speeddial__menu--visible': isVisible, 'g-speeddial__menu--linear': isLinear }"
      :style="menuStyle"
      role="menu"
      :aria-hidden="!isVisible || undefined"
      @keydown="onMenuKeydown"
    >
      <li v-for="(item, index) in model ?? []" :key="index" role="none" class="g-speeddial__menu-item">
        <hr v-if="item.separator" class="g-speeddial__separator" />
        <a
          v-else-if="item.url"
          :href="item.url"
          :target="item.target"
          class="g-speeddial__item"
          :class="{ 'g-speeddial__item--disabled': isItemDisabled(item) }"
          :aria-disabled="isItemDisabled(item) || undefined"
          :tabindex="!isVisible || isItemDisabled(item) ? -1 : 0"
          role="menuitem"
          :style="itemStyle(index)"
          :aria-label="item.label"
          :aria-describedby="tooltipIndex === index ? tooltipId : undefined"
          v-on="tooltipEvents(index)"
          @click="onItemClick(item, $event)"
        >
          <slot name="item" :item="item" :index="index">
            <component :is="resolveItemIcon(item.icon)" v-if="resolveItemIcon(item.icon)" size="18" />
          </slot>
          <span v-if="tooltipIndex === index" :id="tooltipId" role="tooltip"
            class="g-speeddial__tooltip" :class="tooltipClass">{{ item.label }}</span>
        </a>
        <button
          v-else
          type="button"
          class="g-speeddial__item"
          role="menuitem"
          :disabled="isItemDisabled(item)"
          :tabindex="!isVisible || isItemDisabled(item) ? -1 : 0"
          :style="itemStyle(index)"
          :aria-label="item.label"
          :aria-describedby="tooltipIndex === index ? tooltipId : undefined"
          v-on="tooltipEvents(index)"
          v-bind="actionButtonProps"
          @click="onItemClick(item, $event)"
        >
          <slot name="item" :item="item" :index="index">
            <component :is="resolveItemIcon(item.icon)" v-if="resolveItemIcon(item.icon)" size="18" />
          </slot>
          <span v-if="tooltipIndex === index" :id="tooltipId" role="tooltip"
            class="g-speeddial__tooltip" :class="tooltipClass">{{ item.label }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine, RiCloseLine } from '@remixicon/vue'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import {
  arrowKeyAction,
  calculatePointStyle,
  calculateTransitionDelay,
  directionFlex,
  densityRadius,
  isLinearType
} from './speedDialUtils'
import type { SpeedDialItem, SpeedDialProps } from '../types'
import { useSpeedDialTooltip } from './speedDialTooltip'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

interface Props extends SpeedDialProps {
  density?: ControlDensity
  buttonSpacing?: number
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  model: undefined,
  visible: undefined,
  direction: 'up',
  transitionDelay: 30,
  type: 'linear',
  radius: undefined,
  mask: false,
  disabled: false,
  hideOnClickOutside: true,
  buttonClass: undefined,
  maskStyle: undefined,
  maskClass: undefined,
  showIcon: undefined,
  hideIcon: undefined,
  rotateAnimation: true,
  tooltipOptions: undefined,
  buttonProps: undefined,
  actionButtonProps: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined
})

const emit = defineEmits<{
  'update:visible': [visible: boolean]
}>()

const rootEl = ref<HTMLElement | null>(null)
const buttonEl = ref<HTMLElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)

// ---------- 受控 visible ----------
const innerVisible = ref(props.visible ?? false)
watch(() => props.visible, value => {
  if (value !== undefined) innerVisible.value = value
})
const isVisible = computed(() => props.visible ?? innerVisible.value)
const { tooltipIndex, tooltipId, tooltipClass, tooltipEvents, clearTooltip } = useSpeedDialTooltip(props, isVisible)

function setVisible(value: boolean): void {
  if (isVisible.value === value) return
  if (props.visible === undefined) innerVisible.value = value
  emit('update:visible', value)
}

function show(focusFirst = false): void {
  if (props.disabled) return
  setVisible(true)
  if (focusFirst) nextTick(() => { if (isVisible.value) focusItemAt(0) })
}

function hide(restoreFocus = false): void {
  clearTooltip()
  setVisible(false)
  if (restoreFocus) buttonEl.value?.focus()
}

function toggle(): void {
  if (isVisible.value) hide()
  else show()
}

// ---------- 布局 ----------
const isLinear = computed(() => isLinearType(props.type))

const DIRECTION_CLASSES: Record<string, string> = {
  up: 'g-speeddial--up',
  down: 'g-speeddial--down',
  left: 'g-speeddial--left',
  right: 'g-speeddial--right',
  'up-left': 'g-speeddial--up-left',
  'up-right': 'g-speeddial--up-right',
  'down-left': 'g-speeddial--down-left',
  'down-right': 'g-speeddial--down-right'
}

const TYPE_CLASSES: Record<string, string> = {
  linear: 'g-speeddial--linear',
  circle: 'g-speeddial--circle',
  'semi-circle': 'g-speeddial--semi-circle',
  'quarter-circle': 'g-speeddial--quarter-circle'
}

const rootClasses = computed(() => [
  'g-speeddial',
  DIRECTION_CLASSES[props.direction ?? 'up'],
  TYPE_CLASSES[props.type ?? 'linear'],
  { 'g-speeddial--open': isVisible.value, 'g-speeddial--disabled': props.disabled }
])

const { tokens, densityStyle } = useDensity(() => props.density, 'control', 'g-speed-dial')
const buttonSize = computed(() => tokens.value ? tokens.value.minHeight! + 8 : 48)
const itemSize = computed(() => tokens.value?.minHeight ?? 40)
const buttonSpacing = computed(() => props.buttonSpacing ?? tokens.value?.gap ?? 8)
const rootStyle = computed(() => {
  const flex = isLinear.value ? directionFlex(props.direction ?? 'up') : undefined
  return {
    ...densityStyle.value,
    '--g-speeddial-button-size': `${buttonSize.value}px`,
    '--g-speeddial-item-size': `${itemSize.value}px`,
    '--g-speeddial-gap': `${buttonSpacing.value}px`,
    flexDirection: flex?.root,
    alignItems: flex?.alignItems,
    justifyContent: flex?.justifyContent
  }
})

const menuStyle = computed(() => {
  if (!isLinear.value) return undefined
  const flex = directionFlex(props.direction ?? 'up')
  return { flexDirection: flex.root, alignItems: flex.alignItems }
})

const itemCount = computed(() => (props.model ?? []).length)
const radius = computed(() => props.radius ?? (tokens.value || props.buttonSpacing !== undefined
  ? densityRadius(itemCount.value, props.type, buttonSize.value, itemSize.value, buttonSpacing.value)
  : itemCount.value * 20))

function itemStyle(index: number): Record<string, string> {
  const delay = `${calculateTransitionDelay(index, itemCount.value, props.transitionDelay ?? 30, isVisible.value)}ms`
  if (isLinear.value) return { transitionDelay: delay }
  return {
    ...calculatePointStyle(index, itemCount.value, props.type ?? 'linear', props.direction ?? 'up', radius.value),
    transitionDelay: delay
  }
}

// ---------- 图标 ----------
const mainIcon = computed(() => {
  if (props.showIcon || props.hideIcon) return null
  return isVisible.value ? RiCloseLine : RiAddLine
})

function resolveItemIcon(icon?: string) {
  return icon ? resolveFasIcon(icon) : null
}

// ---------- 交互 ----------
function isItemDisabled(item: SpeedDialItem): boolean {
  return !!(props.disabled || item.disabled || props.actionButtonProps?.disabled)
}

function onItemClick(item: SpeedDialItem, event: MouseEvent): void {
  if (!isVisible.value || isItemDisabled(item)) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  item.command?.()
  hide()
}

function onButtonKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    show(true)
  } else if (event.key === 'Escape' && isVisible.value) {
    hide(true)
  }
}

function enabledItems(): HTMLElement[] {
  return Array.from(menuEl.value?.querySelectorAll<HTMLElement>('.g-speeddial__item') ?? [])
    .filter(item => !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true')
}

function focusItemAt(index: number): void {
  const items = enabledItems()
  if (items.length === 0) return
  const wrapped = (index % items.length + items.length) % items.length
  items[wrapped]?.focus()
}

function onMenuKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    hide(true)
    return
  }
  if (event.key === 'Tab') {
    hide()
    return
  }
  const action = arrowKeyAction(props.direction ?? 'up', event.key)
  if (!action) return
  event.preventDefault()
  const items = enabledItems()
  const current = items.findIndex(el => el === document.activeElement)
  const next = action === 'next' ? current + 1 : current - 1
  focusItemAt(next < 0 ? items.length - 1 : next)
}

// ---------- 外点关闭 ----------
function onDocumentMouseDown(event: MouseEvent): void {
  if (!isVisible.value || props.hideOnClickOutside === false) return
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) hide()
}

if (typeof document !== 'undefined') {
  document.addEventListener('mousedown', onDocumentMouseDown)
}
onUnmounted(() => document.removeEventListener('mousedown', onDocumentMouseDown))
</script>

<style scoped src="./GSpeedDial.styles.css"></style>
