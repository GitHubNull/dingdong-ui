<script setup lang="ts">
import { computed, provide } from 'vue'
import { useDensity } from '../../../composables/useDensity'

import type { ViewStackProps } from '../types'
import { VIEW_STACK_KEY } from './composables/useViewStack'

const props = withDefaults(defineProps<ViewStackProps>(), {
  lazy: false
})

const { densityStyle } = useDensity(() => props.density, 'container', 'g-view-stack')

const current = computed(() => props.modelValue)
const lazy = computed(() => props.lazy)

provide(VIEW_STACK_KEY, { current, lazy })
</script>

<template>
  <div class="g-view-stack" :style="densityStyle">
    <slot />
  </div>
</template>

<style scoped>
.g-view-stack {
  display: grid;
  box-sizing: border-box;
  padding: var(--g-view-stack-density-py, 0) var(--g-view-stack-density-px, 0);
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  min-width: 0;
  min-height: 0;
}
</style>