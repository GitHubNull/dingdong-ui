<template>
  <div :class="cardClasses" :style="densityStyle" :data-density="density">
    <div v-if="$slots.header || title || $slots.extra" class="g-card__header">
      <slot name="header">
        <h3 v-if="title" class="g-card__title">{{ title }}</h3>
      </slot>
      <div v-if="$slots.extra" class="g-card__extra">
        <slot name="extra"></slot>
      </div>
    </div>
    
    <div class="g-card__body" :class="{ 'g-card__body--flush': !bodyPadding }">
      <slot></slot>
    </div>
    
    <div v-if="$slots.footer" class="g-card__footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

interface Props {
  density?: ContainerDensity
  title?: string
  shadow?: 'none' | 'small' | 'medium' | 'large'
  bordered?: boolean
  hoverable?: boolean
  size?: 'small' | 'medium' | 'large'
  bodyPadding?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  shadow: 'small',
  bordered: true,
  hoverable: false,
  size: 'medium',
  bodyPadding: true
})

const { density, densityStyle } = useDensity(() => props.density, 'container', 'g-card')

const cardClasses = computed(() => {
  const baseClasses = [
    'g-card',
    `g-card--${props.size}`,
    'bg-white rounded-lg transition-all duration-200'
  ]

  // Shadow classes
  const shadowClasses = {
    none: '',
    small: 'shadow-sm',
    medium: 'shadow-md',
    large: 'shadow-lg'
  }

  // Border classes
  if (props.bordered) {
    baseClasses.push('border border-gray-200')
  }

  // Hover effect
  if (props.hoverable) {
    baseClasses.push('hover:shadow-lg cursor-pointer')
  }

  return [
    ...baseClasses,
    shadowClasses[props.shadow]
  ].join(' ')
})
</script>

<style scoped>
.g-card__header {
  @apply flex items-center justify-between px-6 py-4 border-b border-gray-100;
}

.g-card__title {
  @apply text-lg font-semibold text-gray-900;
}

.g-card__extra {
  @apply flex items-center gap-2;
}

.g-card__body {
  @apply p-6;
}

.g-card__footer {
  @apply px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-lg;
}

/* Size variations */
.g-card--small .g-card__header,
.g-card--small .g-card__body,
.g-card--small .g-card__footer {
  @apply px-4 py-3;
}

.g-card--large .g-card__header,
.g-card--large .g-card__body,
.g-card--large .g-card__footer {
  @apply px-8 py-6;
}
.g-card[data-density] > .g-card__header,
.g-card[data-density] > .g-card__body,
.g-card[data-density] > .g-card__footer {
  padding: var(--g-card-density-py) var(--g-card-density-px);
}

.g-card[data-density] > .g-card__header,
.g-card[data-density] > .g-card__header > .g-card__extra {
  gap: var(--g-card-density-gap);
}

.g-card > .g-card__body.g-card__body--flush {
  padding: 0;
}
</style>