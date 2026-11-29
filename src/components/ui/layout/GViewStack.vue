<script setup lang="ts">
import { computed, provide } from 'vue'

import type { ViewStackProps } from '../types'
import { VIEW_STACK_KEY } from './composables/useViewStack'

const props = withDefaults(defineProps<ViewStackProps>(), {
  lazy: false
})

const current = computed(() => props.modelValue)
const lazy = computed(() => props.lazy)

provide(VIEW_STACK_KEY, { current, lazy })
</script>

<template>
  <div class="g-view-stack">
    <slot />
  </div>
</template>

<style scoped>
.g-view-stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  min-width: 0;
  min-height: 0;
}
</style>