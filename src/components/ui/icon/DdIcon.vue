<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'
import { DD_ICON_INNER, DD_ICON_SOLID_INNER, type DdIconName } from './ddIconRegistry'

const props = withDefaults(
  defineProps<{
    name: DdIconName
    size?: number | string
    density?: ControlDensity
    /** line=线性（默认，RemixIcon 兼容）；solid=实心剪影 */
    variant?: 'line' | 'solid'
  }>(),
  { variant: 'line' }
)

const { tokens, densityStyle } = useDensity(() => props.density, 'control', 'dd-icon')
const effectiveSize = computed(() => props.size ?? tokens.value?.iconSize ?? 24)

const inner = computed(
  () =>
    (props.variant === 'solid' ? DD_ICON_SOLID_INNER[props.name] : DD_ICON_INNER[props.name]) ?? ''
)
</script>

<template>
  <svg
    v-if="variant === 'solid'"
    class="dd-icon dd-icon--solid"
    :width="effectiveSize"
    :height="effectiveSize"
    :style="densityStyle"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    v-html="inner"
  />
  <svg
    v-else
    class="dd-icon"
    :width="effectiveSize"
    :height="effectiveSize"
    :style="densityStyle"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    v-html="inner"
  />
</template>

<style scoped>
.dd-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

/* 线性版品牌点缀段（琥珀），源文件中以 class="dd-accent" 标记 */
.dd-icon:not(.dd-icon--solid) :deep(.dd-accent) {
  stroke: #f59e0b;
}

/* 实心版点缀段为填充色块 */
.dd-icon--solid :deep(.dd-accent) {
  fill: #f59e0b;
  stroke: none;
}
</style>
