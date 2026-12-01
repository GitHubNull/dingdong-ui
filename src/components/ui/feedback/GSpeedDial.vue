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
      @keydown="onMenuKeydown"
    >
      <li v-for="(item, index) in model ?? []" :key="index" role="none" class="g-speeddial__menu-item">
        <hr v-if="item.separator" class="g-speeddial__separator" />
        <a
          v-else-if="item.url"
          :href="item.url"
          :target="item.target"
          class="g-speeddial__item"
          :class="{ 'g-speeddial__item--disabled': item.disabled, 'g-speeddial__item--label-left': labelLeft(index) }"
          role="menuitem"
          :style="itemStyle(index)"
          :aria-label="item.label"
          :title="tooltipOptions ? item.label : undefined"
          @click="onItemClick(item, $event)"
        >
          <slot name="item" :item="item" :index="index">
            <component :is="resolveItemIcon(item.icon)" v-if="resolveItemIcon(item.icon)" size="18" />
            <span v-if="item.label" class="g-speeddial__item-label">{{ item.label }}</span>
          </slot>
        </a>
        <button
          v-else
          type="button"
          class="g-speeddial__item"
          :class="{ 'g-speeddial__item--label-left': labelLeft(index) }"
          role="menuitem"
          :disabled="item.disabled"
          :style="itemStyle(index)"
          :aria-label="item.label"
          :title="tooltipOptions ? item.label : undefined"
          v-bind="actionButtonProps"
          @click="onItemClick(item, $event)"
        >
          <slot name="item" :item="item" :index="index">
            <component :is="resolveItemIcon(item.icon)" v-if="resolveItemIcon(item.icon)" size="18" />
            <span v-if="item.label" class="g-speeddial__item-label">{{ item.label }}</span>
          </slot>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine, RiCloseLine } from '@remixicon/vue'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import {
  arrowKeyAction,
  calculatePointStyle,
  calculateTransitionDelay,
  directionFlex,
  isLinearType,
  pointOffset
} from './speedDialUtils'
import type { SpeedDialItem, SpeedDialProps } from '../types'

const { t } = useI18n()

const props = withDefaults(defineProps<SpeedDialProps>(), {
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
const isVisible = computed(() => innerVisible.value)

function setVisible(value: boolean): void {
  if (innerVisible.value === value) return
  innerVisible.value = value
  emit('update:visible', value)
}

function show(focusFirst = false): void {
  if (props.disabled) return
  setVisible(true)
  // 菜单项常驻 DOM（CSS 控制可见性），可同步聚焦
  if (focusFirst) focusItemAt(0)
}

function hide(restoreFocus = false): void {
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

const rootStyle = computed(() => {
  if (!isLinear.value) return undefined
  const flex = directionFlex(props.direction ?? 'up')
  return {
    flexDirection: flex.root,
    alignItems: flex.alignItems,
    justifyContent: flex.justifyContent
  }
})

const menuStyle = computed(() => {
  if (!isLinear.value) return undefined
  const flex = directionFlex(props.direction ?? 'up')
  return { flexDirection: flex.root, alignItems: flex.alignItems }
})

const itemCount = computed(() => (props.model ?? []).length)

function itemStyle(index: number): Record<string, string> {
  const delay = `${calculateTransitionDelay(index, itemCount.value, props.transitionDelay ?? 30, isVisible.value)}ms`
  if (isLinear.value) return { transitionDelay: delay }
  return {
    ...calculatePointStyle(index, itemCount.value, props.type ?? 'linear', props.direction ?? 'up', props.radius ?? 0),
    transitionDelay: delay
  }
}

/** 径向落点在按钮左侧时标签翻到左侧，避免压住主按钮/相邻项；水平线性标签由 CSS 挂到 item 下方 */
function labelLeft(index: number): boolean {
  if (isLinear.value) return false
  const offset = pointOffset(index, itemCount.value, props.type ?? 'linear', props.direction ?? 'up', props.radius ?? 0)
  // 阈值吸收 cos(3π/2) 一类的浮点尾数，正上/正下方落点不翻转
  return (offset?.dx ?? 0) < -1e-9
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
function onItemClick(item: SpeedDialItem, event: MouseEvent): void {
  if (item.disabled) {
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

function focusItemAt(index: number): void {
  const items = menuEl.value?.querySelectorAll<HTMLElement>('.g-speeddial__item:not(:disabled)')
  if (!items || items.length === 0) return
  const clamped = Math.max(0, Math.min(index, items.length - 1))
  items[clamped]?.focus()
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
  const items = Array.from(menuEl.value?.querySelectorAll<HTMLElement>('.g-speeddial__item:not(:disabled)') ?? [])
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
