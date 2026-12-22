<template>
  <td :style="outerStyle">
    <div v-if="itemSize" class="g-datatable__virtual-cell-content" :style="contentStyle"><slot /></div>
    <slot v-else />
  </td>
</template>

<script setup lang="ts">
import { computed, normalizeStyle } from 'vue'
import type { ControlDensity } from '../types/density'
import { densityTokensOf } from '../densityTokens'
import { densityCellStyle } from './columnRegistry'

const props = defineProps<{
  itemSize?: number
  density?: ControlDensity
  cellStyle?: any
  gridlines?: boolean
  size?: 'small' | 'large'
  editing?: boolean
}>()
const resolvedStyle = computed(() => normalizeStyle([densityCellStyle(props.density), props.cellStyle]) as Record<string, any> ?? {})
const outerStyle = computed(() => props.itemSize ? [resolvedStyle.value, {
  padding: 0, borderTopWidth: 0, borderBottomWidth: 0, height: `${props.itemSize}px`
}] : resolvedStyle.value)
const contentStyle = computed(() => {
  if (!props.itemSize) return undefined
  const tokens = densityTokensOf(props.density, 'container')
  // 内部按钮在固定步长中收敛点击盒；自定义槽不裁切，需调用方提供足够 itemSize。
  const border = props.gridlines ? 2 : 0
  const controlHeight = Math.min(tokens?.minHeight ?? 24, Math.max(0, props.itemSize - border))
  const legacyPy = props.editing ? 4 : props.size === 'small' ? 4 : props.size === 'large' ? 12 : 8
  const legacyPx = props.editing ? 4 : props.size === 'small' ? 8 : props.size === 'large' ? 16 : 14
  const py = Math.max(0, Math.min(tokens?.py ?? legacyPy, (props.itemSize - border - controlHeight) / 2))
  const padding: Record<string, any> = { padding: `${py}px ${tokens?.px ?? legacyPx}px` }
  // 精确的单元格 padding 高于 density；固定步长下同样由调用方保证内容可容纳。
  const styles = normalizeStyle(props.cellStyle) as Record<string, any> ?? {}
  for (const [key, value] of Object.entries(styles)) {
    if (key.startsWith('padding')) padding[key] = value
  }
  return {
    height: `${props.itemSize}px`, boxSizing: 'border-box' as const,
    display: 'flex', alignItems: 'center', minWidth: 0,
    ...padding,
    borderTop: props.gridlines ? '1px solid rgb(var(--c-slate-200, 226 232 240))' : undefined,
    borderBottom: props.gridlines ? '1px solid rgb(var(--c-slate-200, 226 232 240))' : undefined,
    '--g-table-cell-density-min-height': tokens ? `${controlHeight}px` : 'initial'
  }
})
</script>
