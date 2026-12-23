<template>
  <div class="g-dropdown" ref="dropdownRef" :style="densityStyle">
    <div class="g-dropdown__trigger" :aria-expanded="visible" :aria-disabled="disabled"
      @click="handleTriggerClick"
      @mouseenter="trigger === 'hover' && openDropdown()"
      @mouseleave="trigger === 'hover' && startCloseTimer()">
      <slot name="trigger"><GButton :disabled="disabled">Dropdown<DdArrowDown size="14" /></GButton></slot>
    </div>
    <Transition name="dropdown">
      <div v-if="visible" :class="dropdownClasses" :style="menuStyle" :data-placement="placement"
        @mouseenter="trigger === 'hover' && clearCloseTimer()"
        @mouseleave="trigger === 'hover' && startCloseTimer()">
        <span v-if="arrow" class="g-dropdown__arrow" aria-hidden="true"></span>
        <slot></slot>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { DdArrowDown } from '../icon/ddCompatIcons'
import GButton from '../basic/GButton.vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

interface Props {
  density?: ContainerDensity
  trigger?: 'click' | 'hover'
  placement?: 'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end'
  disabled?: boolean
  arrow?: boolean
  /** 沿用原 Tailwind 间距标尺：1 = 4px。 */
  offset?: number
}
const props = withDefaults(defineProps<Props>(), {
  trigger: 'click', placement: 'bottom-start', disabled: false, arrow: true, offset: 4
})
const emit = defineEmits<{ 'visible-change': [visible: boolean] }>()
const { densityStyle } = useDensity(() => props.density, 'container', 'g-dropdown')
const dropdownRef = ref<HTMLElement>()
const visible = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | undefined
const placementClasses = {
  bottom: 'top-full left-1/2 -translate-x-1/2', 'bottom-start': 'top-full left-0', 'bottom-end': 'top-full right-0',
  top: 'bottom-full left-1/2 -translate-x-1/2', 'top-start': 'bottom-full left-0', 'top-end': 'bottom-full right-0'
}
const dropdownClasses = computed(() => [
  'g-dropdown__menu absolute z-[2500] bg-white border border-gray-200 rounded-lg shadow-lg min-w-[160px]',
  placementClasses[props.placement]
])
const menuStyle = computed(() => ({
  ...densityStyle.value,
  [props.placement.startsWith('top') ? 'marginBottom' : 'marginTop']: `${props.offset * 4}px`
}))
const clearCloseTimer = () => { clearTimeout(closeTimer); closeTimer = undefined }
const openDropdown = () => {
  clearCloseTimer()
  if (!props.disabled && !visible.value) { visible.value = true; emit('visible-change', true) }
}
const closeDropdown = () => {
  clearCloseTimer()
  if (visible.value) { visible.value = false; emit('visible-change', false) }
}
const handleTriggerClick = () => {
  if (props.disabled || props.trigger !== 'click') return
  if (visible.value) closeDropdown(); else openDropdown()
}
const startCloseTimer = () => { clearCloseTimer(); if (visible.value) closeTimer = setTimeout(closeDropdown, 150) }
const handleClickOutside = (event: Event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) closeDropdown()
}
watch(() => props.disabled, disabled => { if (disabled) closeDropdown() })
watch(() => props.trigger, clearCloseTimer)
defineExpose({ close: closeDropdown })
onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => { document.removeEventListener('click', handleClickOutside); clearCloseTimer() })
</script>

<style scoped>
.g-dropdown { @apply relative inline-block; }
.g-dropdown__trigger { @apply cursor-pointer; }
.g-dropdown__trigger[aria-disabled="true"] { cursor: not-allowed; }
.g-dropdown__menu {
  @apply transform transition-all duration-200 ease-out;
  padding: var(--g-dropdown-density-py, 4px) var(--g-dropdown-density-px, 0px);
}
.g-dropdown__arrow {
  position: absolute;
  width: 8px;
  height: 8px;
  background: inherit;
  transform: rotate(45deg);
  left: calc(50% - 4px);
}
.g-dropdown__menu[data-placement^="bottom"] > .g-dropdown__arrow { top: -5px; border-left: inherit; border-top: inherit; }
.g-dropdown__menu[data-placement^="top"] > .g-dropdown__arrow { bottom: -5px; border-right: inherit; border-bottom: inherit; }
.g-dropdown__menu[data-placement$="start"] > .g-dropdown__arrow { left: 16px; }
.g-dropdown__menu[data-placement$="end"] > .g-dropdown__arrow { left: auto; right: 16px; }
.dropdown-enter-active, .dropdown-leave-active { transition: all 0.2s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-10px) scale(0.95); }
</style>
