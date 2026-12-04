<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { useDensity } from '../../../composables/useDensity'

import type { ViewStackItemProps } from '../types'
import { VIEW_STACK_KEY } from './composables/useViewStack'

const props = withDefaults(defineProps<ViewStackItemProps>(), {
  as: 'div'
})

const { densityStyle } = useDensity(() => props.density, 'container', 'g-view-stack-item')

const context = inject(VIEW_STACK_KEY, null)
const isActive = computed(() => (context ? context.current.value === props.name : true))
const activated = ref(isActive.value)

watch(
  isActive,
  (active) => {
    if (active) activated.value = true
  },
  { immediate: true }
)

const shouldRender = computed(() => !context || !context.lazy.value || activated.value)
</script>

<template>
  <component v-if="shouldRender" :is="as" v-show="isActive" class="g-view-stack__item" :style="densityStyle">
    <slot />
  </component>
</template>

<style scoped>
.g-view-stack__item {
  /* 让内部 sr-only 等绝对定位元素随滚动容器裁剪，避免撑高页面 */
  position: relative;
  box-sizing: border-box;
  padding: var(--g-view-stack-item-density-py, 0) var(--g-view-stack-item-density-px, 0);
  grid-row: 1;
  grid-column: 1;
  min-width: 0;
  min-height: 0;
}
</style>