<template>
  <!-- GColumn 是渲染无关的列定义载体，不输出任何 DOM -->
</template>

<script setup lang="ts">
import { inject, onUnmounted, useAttrs, useSlots } from 'vue'
import {
  G_COLUMN_GROUP,
  G_COLUMN_REGISTRY,
  G_COLUMN_ROW,
  normalizeColumnProps,
  stabilizeColumnAttrs,
  type GColumnInstance
} from './columnRegistry'
import type { ColumnProps } from '../types'
import { useDensity } from '../../../composables/useDensity'

// 不用 defineProps：Boolean 断言会把未传入的可选布尔 prop 变成 false，
// 破坏「未设置 = 默认」的三态语义（showFilterMenu/exportable 等）。attrs 原样保留，
// 仅把模板裸写布尔属性编译出的 '' 归一为 true（normalizeColumnProps）。
defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const slots = useSlots()
const registry = inject(G_COLUMN_REGISTRY, null)
const groupUid = inject(G_COLUMN_GROUP, undefined)
const rowUid = inject(G_COLUMN_ROW, undefined)

const stableProps = stabilizeColumnAttrs(attrs as Record<string, unknown>)
const columnProps = normalizeColumnProps(stableProps as Readonly<ColumnProps>)
const density = useDensity(() => columnProps.density, 'container', 'g-column')
let instance: GColumnInstance | null = null
if (registry) {
  instance = registry.registerColumn(columnProps, slots, groupUid, rowUid, density.level)
} else {
  // eslint-disable-next-line no-console
  console.warn('[dingdong-ui] GColumn 必须作为 GDataTable / GTreeTable 的子组件使用')
}

onUnmounted(() => {
  if (instance && registry) registry.unregisterColumn(instance.uid)
})
</script>
