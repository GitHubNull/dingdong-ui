<template>
  <div
    class="g-mode-dial"
    :class="{ 'g-mode-dial--rotatable': rotatable, 'g-mode-dial--disabled': disabled }"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="group"
    :aria-label="t('ui.modeDial.dial')"
    tabindex="0"
    @keydown="onKeydown"
  >
    <div class="g-mode-dial__marker" aria-hidden="true"></div>
    <div
      ref="discRef"
      class="g-mode-dial__disc"
      :class="{ 'g-mode-dial__disc--dragging': rotationCtl.dragging.value }"
      :style="{ transform: `rotate(${rotationCtl.rotation.value}deg)` }"
      @pointerdown="rotationCtl.onPointerDown"
      @pointermove="rotationCtl.onPointerMove"
      @pointerup="rotationCtl.onPointerUp"
      @pointercancel="rotationCtl.onPointerUp"
      @wheel="onWheel"
    >
      <svg class="g-mode-dial__sectors" viewBox="0 0 100 100" aria-hidden="true">
        <path
          v-for="(item, index) in items"
          :key="item.key"
          :d="wedgePath(index)"
          class="g-mode-dial__sector"
          :class="{
            'g-mode-dial__sector--selected': index === selectedIndex,
            'g-mode-dial__sector--candidate': rotatable && rotationCtl.dragging.value && index === rotationCtl.settledIndex.value,
            'g-mode-dial__sector--disabled': item.disabled || disabled
          }"
        />
      </svg>
      <button
        v-for="(item, index) in items"
        :key="item.key"
        type="button"
        class="g-mode-dial__item"
        :class="{ 'g-mode-dial__item--selected': index === selectedIndex }"
        :style="itemStyle(index)"
        :disabled="item.disabled || disabled"
        :aria-pressed="index === selectedIndex"
        :data-key="item.key"
        @click="onItemClick(index)"
      >
        <component :is="item.icon" v-if="item.icon" :size="iconSize" />
        <span class="g-mode-dial__item-label">{{ item.label }}</span>
      </button>
    </div>
    <button
      type="button"
      class="g-mode-dial__center"
      :disabled="disabled"
      :aria-label="centerLabel || t('ui.modeDial.center')"
      @click="onCenterClick"
    >
      <slot name="center">
        <span v-if="centerLabel" class="g-mode-dial__center-label">{{ centerLabel }}</span>
        <DdLock v-else :size="centerIconSize" />
      </slot>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdLock } from '../icon/ddCompatIcons'
import type { ModeDialItem } from '../types'
import { sectorAngles, sectorPath } from './radialMenuGeometry'
import { rotationForIndex } from './modeDialGeometry'
import { useModeDialRotation } from './useModeDialRotation'

const props = withDefaults(defineProps<{
  items: ModeDialItem[]
  modelValue?: string
  rotatable?: boolean
  size?: number
  centerLabel?: string
  disabled?: boolean
}>(), {
  modelValue: undefined,
  rotatable: false,
  size: 180,
  centerLabel: '',
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [key: string]
  select: [key: string]
  'center-click': []
}>()

const { t } = useI18n()

const HUB_RADIUS = 26
const OUTER_RADIUS = 49.5

const discRef = ref<HTMLElement>()
const selectedIndex = computed(() => props.items.findIndex(item => item.key === props.modelValue))
const disabledIndexes = computed(() => {
  const set = new Set<number>()
  props.items.forEach((item, index) => {
    if (item.disabled) set.add(index)
  })
  return set
})

function commit(index: number): void {
  if (index < 0 || index >= props.items.length) return
  const key = props.items[index].key
  if (key === props.modelValue) return
  emit('update:modelValue', key)
  emit('select', key)
}

const rotationCtl = useModeDialRotation({
  discRef,
  getCount: () => props.items.length,
  getRotatable: () => props.rotatable,
  getDisabled: () => props.disabled,
  getDisabledIndexes: () => disabledIndexes.value,
  getModelValueIndex: () => selectedIndex.value,
  commit
})

const iconSize = computed(() => Math.max(12, Math.min(18, Math.round(props.size * 0.08))))
const centerIconSize = computed(() => Math.max(14, Math.min(22, Math.round(props.size * 0.11))))
const labelRadius = computed(() => props.size * 0.385)

function wedgePath(index: number): string {
  const angles = sectorAngles(props.items.length)[index]
  if (!angles) return ''
  return sectorPath(50, 50, HUB_RADIUS, OUTER_RADIUS, angles.start, angles.end)
}

function itemStyle(index: number): Record<string, string> {
  const angles = sectorAngles(props.items.length)[index]
  if (!angles) return {}
  const center = angles.center * 180 / Math.PI
  return { transform: `translate(-50%, -50%) rotate(${center}deg) translateY(${-labelRadius.value}px)` }
}

function onItemClick(index: number): void {
  if (props.rotatable) {
    rotationCtl.settle(rotationForIndex(index, props.items.length))
  } else {
    commit(index)
  }
}

function onWheel(event: WheelEvent): void {
  if (!props.rotatable || props.disabled) return
  event.preventDefault()
  rotationCtl.onWheel(event)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (props.rotatable) {
    rotationCtl.onKeydown(event)
    return
  }
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const buttons = Array.from(discRef.value?.querySelectorAll<HTMLButtonElement>('.g-mode-dial__item') ?? [])
  if (!buttons.length) return
  const active = document.activeElement
  const current = buttons.indexOf(active as HTMLButtonElement)
  const direction = event.key === 'ArrowRight' ? 1 : -1
  const next = current === -1
    ? (direction === 1 ? 0 : buttons.length - 1)
    : (current + direction + buttons.length) % buttons.length
  buttons[next]?.focus()
}

function onCenterClick(): void {
  emit('center-click')
  if (props.rotatable) commit(rotationCtl.settledIndex.value)
}
</script>

<style scoped>
.g-mode-dial {
  position: relative;
  display: inline-block;
  outline: none;
  touch-action: none;
}

.g-mode-dial:focus-visible {
  box-shadow: 0 0 0 2px rgb(var(--c-primary-500, 59 130 246) / 0.4);
  border-radius: 9999px;
}

.g-mode-dial--disabled {
  opacity: 0.6;
}

.g-mode-dial__marker {
  position: absolute;
  top: -2px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 9px solid rgb(var(--c-primary-500, 59 130 246));
}

.g-mode-dial__disc {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: rgb(var(--c-white, 255 255 255));
  border: 1px solid rgb(var(--c-gray-200, 229 231 235));
  box-shadow: 0 4px 14px rgb(var(--c-gray-900, 17 24 39) / 0.12), inset 0 1px 0 rgb(var(--c-white, 255 255 255) / 0.8);
  transition: transform 0.22s ease;
  cursor: default;
}

.g-mode-dial--rotatable .g-mode-dial__disc {
  cursor: grab;
}

.g-mode-dial__disc--dragging {
  transition: none;
  cursor: grabbing;
}

.g-mode-dial__sectors {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.g-mode-dial__sector {
  fill: transparent;
  stroke: rgb(var(--c-gray-200, 229 231 235));
  stroke-width: 0.4;
}

.g-mode-dial__sector--selected {
  fill: rgb(var(--c-primary-500, 59 130 246) / 0.14);
}

.g-mode-dial__sector--candidate {
  fill: rgb(var(--c-primary-500, 59 130 246) / 0.24);
}

.g-mode-dial__sector--disabled {
  fill: rgb(var(--c-gray-100, 243 244 246));
}

.g-mode-dial__item {
  position: absolute;
  top: 50%;
  left: 50%;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 2px 4px;
  border: none;
  background: transparent;
  color: rgb(var(--c-gray-600, 75 85 99));
  font-size: 11px;
  line-height: 1.1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}

.g-mode-dial__item:hover:not(:disabled) {
  color: rgb(var(--c-primary-500, 59 130 246));
}

.g-mode-dial__item--selected {
  color: rgb(var(--c-primary-600, 37 99 235));
  font-weight: 600;
}

.g-mode-dial__item:disabled {
  color: rgb(var(--c-gray-300, 209 213 219));
  cursor: not-allowed;
}

.g-mode-dial__center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 27%;
  height: 27%;
  border-radius: 9999px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  background: linear-gradient(180deg, rgb(var(--c-white, 255 255 255)), rgb(var(--c-gray-100, 243 244 246)));
  color: rgb(var(--c-gray-500, 107 114 128));
  box-shadow: 0 2px 6px rgb(var(--c-gray-900, 17 24 39) / 0.18), inset 0 1px 0 rgb(var(--c-white, 255 255 255));
  cursor: pointer;
}

.g-mode-dial__center:hover:not(:disabled) {
  color: rgb(var(--c-primary-500, 59 130 246));
  border-color: rgb(var(--c-primary-500, 59 130 246) / 0.5);
}

.g-mode-dial__center:disabled {
  cursor: not-allowed;
}

.g-mode-dial__center-label {
  font-size: 12px;
  font-weight: 600;
}
</style>
