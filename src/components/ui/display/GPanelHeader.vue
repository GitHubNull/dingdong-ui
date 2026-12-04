<template>
  <div class="panel-header" :class="{ compact }" :style="[densityStyle, spacingStyle]">
    <span class="panel-title">
      <slot name="icon" />
      <slot name="title">{{ title }}</slot>
    </span>
    <span
      v-if="hasStats"
      class="panel-stats"
      :class="{ truncate: truncateStats }"
    >
      <slot name="stats">{{ stats }}</slot>
    </span>
    <div class="panel-actions" :style="{ gap: spacingStyle.gap }">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

const props = withDefaults(defineProps<{
  density?: ContainerDensity
  title?: string
  stats?: string
  compact?: boolean
  truncateStats?: boolean
}>(), { compact: undefined })

const { tokens, densityStyle, isExplicit } = useDensity(() => props.density, 'container', 'g-panel-header')
const spacingStyle = computed(() => tokens.value && (isExplicit.value || props.compact === undefined)
  ? { padding: `${tokens.value.py}px ${tokens.value.px}px`, gap: `${tokens.value.gap}px` } : {})

const slots = useSlots()
const hasStats = computed(() => props.stats !== undefined || slots.stats !== undefined)
</script>

<style scoped>
.panel-header {
  @apply flex items-center gap-2 px-3 py-2 border-b border-gray-200 bg-white;
}

.panel-header.compact {
  @apply justify-between px-2 py-1 bg-gray-50 shrink-0;
}

.panel-title {
  @apply text-xs font-semibold text-gray-700;
}

.compact .panel-title {
  @apply flex items-center gap-1 shrink-0;
}

.panel-stats {
  @apply text-xs text-gray-400;
}

.panel-stats.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.panel-actions {
  @apply flex items-center gap-1 ml-auto;
}

.compact .panel-actions {
  @apply gap-1.5 ml-0;
}
</style>
