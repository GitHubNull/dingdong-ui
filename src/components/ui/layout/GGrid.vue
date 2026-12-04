<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { CSSProperties } from 'vue'

import type {
  BreakpointCols,
  GridAlign,
  GridBreakpoint,
  GridProps,
  LayoutGap
} from '../types'
import { isValidCols, normalizeCssLength } from './layoutUtils'

const props = withDefaults(defineProps<GridProps>(), {
  cols: 1,

  align: 'stretch',
  as: 'div'
})

const GAP_CLASS: Record<LayoutGap, string> = {
  none: 'g-grid--gap-none',
  xs: 'g-grid--gap-xs',
  sm: 'g-grid--gap-sm',
  md: 'g-grid--gap-md',
  lg: 'g-grid--gap-lg',
  xl: 'g-grid--gap-xl'
}

const ALIGN_CLASS: Record<GridAlign, string> = {
  start: 'g-grid--align-start',
  center: 'g-grid--align-center',
  end: 'g-grid--align-end',
  stretch: 'g-grid--align-stretch'
}

const BREAKPOINTS: GridBreakpoint[] = ['base', 'sm', 'md', 'lg', 'xl', '2xl']

const { densityStyle, tokens } = useDensity(() => props.density, 'container', 'g-grid')
const effectiveGap = computed(() => props.gap ?? 'md')
const spacingStyle = computed(() => ({
  ...densityStyle.value,
  gap: props.gap === undefined && tokens.value ? `${tokens.value.gap}px` : undefined
}))

const gridClasses = computed(() => [
  'g-grid',
  GAP_CLASS[effectiveGap.value] ?? GAP_CLASS.md,
  ALIGN_CLASS[props.align] ?? ALIGN_CLASS.stretch,
  { 'g-grid--auto': props.minItem !== undefined }
])

const gridStyle = computed<CSSProperties>(() => {
  const style: Record<string, string> = {}

  if (props.minItem !== undefined) {
    style['--g-grid-min-item'] = normalizeCssLength(props.minItem, '16rem')
    return style as unknown as CSSProperties
  }

  if (typeof props.cols === 'number') {
    style['--g-grid-cols-base'] = String(isValidCols(props.cols) ? props.cols : 1)
    return style as unknown as CSSProperties
  }

  const cols: BreakpointCols = props.cols ?? {}
  for (const breakpoint of BREAKPOINTS) {
    const value = cols[breakpoint]
    if (isValidCols(value)) {
      style[`--g-grid-cols-${breakpoint}`] = String(value)
    }
  }

  if (!style['--g-grid-cols-base']) {
    style['--g-grid-cols-base'] = '1'
  }

  return style as unknown as CSSProperties
})
</script>

<template>
  <component :is="as" :class="gridClasses" :style="[spacingStyle, gridStyle]">
    <slot />
  </component>
</template>

<style scoped>
.g-grid {
  display: grid;
  min-width: 0;
  gap: 16px;
  grid-template-columns: repeat(var(--g-grid-cols-base, 1), minmax(0, 1fr));
}

@media (min-width: 640px) {
  .g-grid {
    grid-template-columns: repeat(
      var(--g-grid-cols-sm, var(--g-grid-cols-base, 1)),
      minmax(0, 1fr)
    );
  }
}

@media (min-width: 768px) {
  .g-grid {
    grid-template-columns: repeat(
      var(--g-grid-cols-md, var(--g-grid-cols-sm, var(--g-grid-cols-base, 1))),
      minmax(0, 1fr)
    );
  }
}

@media (min-width: 1024px) {
  .g-grid {
    grid-template-columns: repeat(
      var(--g-grid-cols-lg, var(--g-grid-cols-md, var(--g-grid-cols-sm, var(--g-grid-cols-base, 1)))),
      minmax(0, 1fr)
    );
  }
}

@media (min-width: 1280px) {
  .g-grid {
    grid-template-columns: repeat(
      var(--g-grid-cols-xl, var(--g-grid-cols-lg, var(--g-grid-cols-md, var(--g-grid-cols-sm, var(--g-grid-cols-base, 1))))),
      minmax(0, 1fr)
    );
  }
}

@media (min-width: 1536px) {
  .g-grid {
    grid-template-columns: repeat(
      var(--g-grid-cols-2xl, var(--g-grid-cols-xl, var(--g-grid-cols-lg, var(--g-grid-cols-md, var(--g-grid-cols-sm, var(--g-grid-cols-base, 1)))))),
      minmax(0, 1fr)
    );
  }
}

.g-grid--auto {
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, var(--g-grid-min-item, 16rem)), 1fr)
  );
}

.g-grid :slotted(*) {
  min-width: 0;
  min-height: 0;
}

.g-grid--gap-none {
  gap: 0;
}

.g-grid--gap-xs {
  gap: 4px;
}

.g-grid--gap-sm {
  gap: 8px;
}

.g-grid--gap-md {
  gap: 16px;
}

.g-grid--gap-lg {
  gap: 24px;
}

.g-grid--gap-xl {
  gap: 32px;
}

.g-grid--align-start {
  align-items: start;
}

.g-grid--align-center {
  align-items: center;
}

.g-grid--align-end {
  align-items: end;
}

.g-grid--align-stretch {
  align-items: stretch;
}
</style>