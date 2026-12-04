<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'

import type {
  LayoutGap,
  StackAlign,
  StackDirection,
  StackJustify,
  StackProps
} from '../types'

const props = withDefaults(defineProps<StackProps>(), {
  direction: 'row',

  align: 'stretch',
  justify: 'start',
  wrap: false,
  inline: false,
  as: 'div'
})

const DIRECTION_CLASS: Record<StackDirection, string> = {
  row: 'g-stack--row',
  column: 'g-stack--column'
}

const GAP_CLASS: Record<LayoutGap, string> = {
  none: 'g-stack--gap-none',
  xs: 'g-stack--gap-xs',
  sm: 'g-stack--gap-sm',
  md: 'g-stack--gap-md',
  lg: 'g-stack--gap-lg',
  xl: 'g-stack--gap-xl'
}

const ALIGN_CLASS: Record<StackAlign, string> = {
  start: 'g-stack--align-start',
  center: 'g-stack--align-center',
  end: 'g-stack--align-end',
  stretch: 'g-stack--align-stretch',
  baseline: 'g-stack--align-baseline'
}

const JUSTIFY_CLASS: Record<StackJustify, string> = {
  start: 'g-stack--justify-start',
  center: 'g-stack--justify-center',
  end: 'g-stack--justify-end',
  between: 'g-stack--justify-between',
  around: 'g-stack--justify-around',
  evenly: 'g-stack--justify-evenly'
}

const { densityStyle, tokens } = useDensity(() => props.density, 'container', 'g-stack')
const effectiveGap = computed(() => props.gap ?? 'md')
const stackStyle = computed(() => ({
  ...densityStyle.value,
  gap: props.gap === undefined && tokens.value ? `${tokens.value.gap}px` : undefined
}))

const stackClasses = computed(() => [
  'g-stack',
  DIRECTION_CLASS[props.direction] ?? DIRECTION_CLASS.row,
  GAP_CLASS[effectiveGap.value] ?? GAP_CLASS.md,
  ALIGN_CLASS[props.align] ?? ALIGN_CLASS.stretch,
  JUSTIFY_CLASS[props.justify] ?? JUSTIFY_CLASS.start,
  {
    'g-stack--wrap': props.wrap,
    'g-stack--inline': props.inline
  }
])
</script>

<template>
  <component :is="as" :class="stackClasses" :style="stackStyle">
    <slot />
  </component>
</template>

<style scoped>
.g-stack {
  display: flex;
  min-width: 0;
}

.g-stack--inline {
  display: inline-flex;
}

.g-stack--row {
  flex-direction: row;
}

.g-stack--column {
  flex-direction: column;
}

.g-stack--wrap {
  flex-wrap: wrap;
}

.g-stack--align-start {
  align-items: flex-start;
}

.g-stack--align-center {
  align-items: center;
}

.g-stack--align-end {
  align-items: flex-end;
}

.g-stack--align-stretch {
  align-items: stretch;
}

.g-stack--align-baseline {
  align-items: baseline;
}

.g-stack--justify-start {
  justify-content: flex-start;
}

.g-stack--justify-center {
  justify-content: center;
}

.g-stack--justify-end {
  justify-content: flex-end;
}

.g-stack--justify-between {
  justify-content: space-between;
}

.g-stack--justify-around {
  justify-content: space-around;
}

.g-stack--justify-evenly {
  justify-content: space-evenly;
}

.g-stack--gap-none {
  gap: 0;
}

.g-stack--gap-xs {
  gap: 4px;
}

.g-stack--gap-sm {
  gap: 8px;
}

.g-stack--gap-md {
  gap: 16px;
}

.g-stack--gap-lg {
  gap: 24px;
}

.g-stack--gap-xl {
  gap: 32px;
}
</style>