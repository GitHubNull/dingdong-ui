<template>
  <div class="g-progress" :style="densityStyle" :data-density="density">
    <div v-if="showInfo" class="g-progress__info">
      <span class="g-progress__text">
        <slot name="format" :percent="safePercent">
          {{ safePercent }}%
        </slot>
      </span>
    </div>
    
    <div :class="progressClasses" :style="trackStyle" role="progressbar" :aria-valuenow="safePercent" :aria-valuemin="0" :aria-valuemax="100">
      <div 
        class="g-progress__bar"
        :style="progressStyle"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

interface Props {
  density?: ControlDensity
  percent: number
  size?: 'small' | 'medium' | 'large'
  status?: 'normal' | 'success' | 'warning' | 'danger'
  showInfo?: boolean
  strokeWidth?: number
  strokeColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  percent: 0,
  size: 'medium',
  status: 'normal',
  showInfo: true
})

const { density, tokens, densityStyle } = useDensity(() => props.density, 'control', 'g-progress')
const safePercent = computed(() => Number.isFinite(props.percent) ? Math.max(0, Math.min(100, props.percent)) : 0)
const progressClasses = 'g-progress__track bg-gray-200 rounded-full overflow-hidden'
const trackStyle = computed(() => ({
  height: `${props.strokeWidth ?? (tokens.value ? tokens.value.py * 2 + 2 : { small: 4, medium: 8, large: 12 }[props.size])}px`
}))

const progressStyle = computed(() => {
  
  // Status colors
  const statusColors = {
    normal: props.strokeColor || 'rgb(var(--c-blue-500, 59 130 246))',
    success: 'rgb(var(--c-green-500, 34 197 94))',
    warning: 'rgb(var(--c-amber-500, 245 158 11))',
    danger: 'rgb(var(--c-red-500, 239 68 68))'
  }

  return {
    width: `${safePercent.value}%`,
    backgroundColor: statusColors[props.status],
    transition: 'width 0.3s ease'
  }
})
</script>

<style scoped>
.g-progress {
  @apply flex items-center gap-3;
}

.g-progress[data-density] {
  gap: var(--g-progress-density-gap);
}

.g-progress__info {
  @apply flex-shrink-0;
}

.g-progress__text {
  @apply text-sm text-gray-600 font-medium;
}

.g-progress__track {
  @apply flex-1 relative;
}

.g-progress__bar {
  @apply h-full rounded-full;
}
</style>