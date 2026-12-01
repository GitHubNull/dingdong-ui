<template>
  <slot />
</template>

<script setup lang="ts">
import { inject, onUnmounted, provide, useSlots } from 'vue'
import { G_COLUMN_GROUP, G_COLUMN_REGISTRY, type GColumnGroupInstance } from './columnRegistry'
import type { ColumnGroupProps } from '../types'

const props = withDefaults(defineProps<ColumnGroupProps>(), {
  type: 'header'
})
const slots = useSlots()
const registry = inject(G_COLUMN_REGISTRY, null)

let instance: GColumnGroupInstance | null = null
if (registry) {
  instance = registry.registerGroup(props.type, slots)
  provide(G_COLUMN_GROUP, instance.uid)
} else {
  // eslint-disable-next-line no-console
  console.warn('[dingdong-ui] GColumnGroup 必须作为 GDataTable 的子组件使用')
}

onUnmounted(() => {
  if (instance && registry) registry.unregisterGroup(instance.uid)
})
</script>
