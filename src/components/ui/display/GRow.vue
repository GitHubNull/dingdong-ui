<template>
  <!-- GRow 是渲染无关的表头/表尾行定义载体，只透传插槽，不输出自有 DOM -->
  <slot />
</template>

<script setup lang="ts">
import { inject, onUnmounted, provide } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'
import { G_COLUMN_GROUP, G_COLUMN_REGISTRY, G_COLUMN_ROW, type GColumnRowInstance } from './columnRegistry'

const props = defineProps<{ density?: ContainerDensity }>()
const density = useDensity(() => props.density, 'container', 'g-row')
const registry = inject(G_COLUMN_REGISTRY, null)
const groupUid = inject(G_COLUMN_GROUP, undefined)

if (groupUid === undefined) {
  // eslint-disable-next-line no-console
  console.warn('[dingdong-ui] GRow 必须作为 GColumnGroup 的子组件使用')
}

let instance: GColumnRowInstance | null = null
if (registry && groupUid !== undefined) {
  instance = registry.registerRow(groupUid, density.level)
  provide(G_COLUMN_ROW, instance.uid)
}

onUnmounted(() => {
  if (instance && registry) registry.unregisterRow(instance.uid)
})
</script>
