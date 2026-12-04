<template>
  <div v-show="visible" class="g-tab-panel" :style="densityStyle" :data-density="density">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

interface Props {
  density?: ContainerDensity
  name: string
  activeTab?: string
}

const props = defineProps<Props>()
const { density, densityStyle } = useDensity(() => props.density, 'container', 'g-tab-panel')

const visible = computed(() => props.activeTab === props.name)
</script>

<style scoped>
.g-tab-panel {
  height: 100%;
  overflow: auto;
}

.g-tab-panel[data-density] {
  padding: var(--g-tab-panel-density-py) var(--g-tab-panel-density-px);
}
</style>