<template>
  <tbody ref="tbodyEl" class="g-datatable__tbody">
    <!-- 冻结行 -->
    <DataTableRow
      v-for="(row, index) in ctx.props.frozenValue ?? []"
      :key="`frozen-${index}`"
      :flat-row="{ type: 'data', row, index, dataIndex: index, level: 0 }"
      frozen
    />
    <tr v-if="virtualRange && virtualRange.paddingStart > 0" class="g-datatable__spacer-row" aria-hidden="true">
      <td :colspan="ctx.totalColspan.value" :style="{ height: `${virtualRange.paddingStart}px` }" />
    </tr>
    <template v-for="flatRow in visibleFlatRows" :key="keyFor(flatRow)">
      <DataTableRow
        v-if="flatRow.type === 'data'"
        :flat-row="flatRow"
        :focus-index="ctx.keyboard.focusIndexFor(flatRow)"
      />
      <tr v-else-if="flatRow.type === 'expansion'" class="g-datatable__expansion-row">
        <td :colspan="ctx.totalColspan.value">
          <ColumnSlot
            v-if="ctx.slots.expansion"
            :slot="ctx.slots.expansion"
            :scope="{ data: flatRow.row, index: flatRow.dataIndex }"
          />
        </td>
      </tr>
      <tr v-else-if="flatRow.type === 'group'" class="g-datatable__group-header-row">
        <td :colspan="ctx.totalColspan.value">
          <button
            v-if="flatRow.expandable"
            type="button"
            class="g-datatable__group-toggler"
            :aria-label="flatRow.expanded ? t('ui.dataTable.collapseRow') : t('ui.dataTable.expandRow')"
            @click="ctx.state.toggleGroupExpansion(flatRow.groupValue, $event)"
          >
            <RiArrowDownSLine v-if="flatRow.expanded" size="16" />
            <RiArrowRightSLine v-else size="16" />
          </button>
          <ColumnSlot
            v-if="ctx.slots.groupheader"
            :slot="ctx.slots.groupheader"
            :scope="{ data: flatRow.row, value: flatRow.groupValue, field: groupFieldName }"
          />
          <span v-else>{{ flatRow.groupValue }}</span>
        </td>
      </tr>
      <tr v-else-if="flatRow.type === 'groupFooter'" class="g-datatable__group-footer-row">
        <td :colspan="ctx.totalColspan.value">
          <ColumnSlot
            v-if="ctx.slots.groupfooter"
            :slot="ctx.slots.groupfooter"
            :scope="{ data: flatRow.row, value: flatRow.groupValue, field: groupFieldName }"
          />
        </td>
      </tr>
    </template>
    <tr v-if="virtualRange && virtualRange.paddingEnd > 0" class="g-datatable__spacer-row" aria-hidden="true">
      <td :colspan="ctx.totalColspan.value" :style="{ height: `${virtualRange.paddingEnd}px` }" />
    </tr>
    <tr v-if="ctx.flatRows.value.length === 0" class="g-datatable__empty-row">
      <td :colspan="ctx.totalColspan.value">
        <ColumnSlot v-if="ctx.slots.empty" :slot="ctx.slots.empty" :scope="{}" />
        <span v-else>{{ ctx.props.emptyMessage ?? t('ui.dataTable.empty') }}</span>
      </td>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiArrowDownSLine, RiArrowRightSLine } from '@remixicon/vue'
import ColumnSlot from './ColumnSlot'
import DataTableRow from './DataTableRow.vue'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'
import type { FlatRow } from './dataTableRows'
import { getItemKey } from './listUtils'
import { alignRangeToStep, computeVirtualRange, type VirtualRange } from './virtualRange'

const { t } = useI18n()
const ctx = inject(G_DATA_TABLE_CONTEXT)!

const groupFieldName = computed(() =>
  typeof ctx.props.groupRowsBy === 'string' ? ctx.props.groupRowsBy : undefined
)

// ---------- 键盘导航：聚焦目标行（仅在键盘驱动移动时执行，鼠标点击不抢焦点） ----------
const tbodyEl = ref<HTMLElement | null>(null)
watch(
  () => ctx.keyboard.focusTick.value,
  async () => {
    await nextTick()
    const index = ctx.keyboard.focusedIndex.value
    tbodyEl.value
      ?.querySelector<HTMLElement>(`[data-g-row-index="${index}"]`)
      ?.focus()
  }
)

// ---------- 虚拟滚动（固定行高 + 上下 spacer，保留表格语义） ----------
const virtualOptions = computed(() => ctx.props.virtualScrollerOptions)
const virtualEnabled = computed(() => !!virtualOptions.value && !!ctx.props.scrollable)

const itemSize = computed(() => {
  const size = virtualOptions.value?.itemSize
  const value = Array.isArray(size) ? size[1] : size
  return typeof value === 'number' && value > 0 ? value : 0
})

const scrollTop = ref(0)
const viewportHeight = ref(0)
let detachScroll: (() => void) | null = null

onMounted(() => {
  const el = ctx.scrollEl.value
  if (!el || !virtualEnabled.value) return
  viewportHeight.value = el.clientHeight
  const onScroll = () => {
    scrollTop.value = el.scrollTop
    viewportHeight.value = el.clientHeight
  }
  el.addEventListener('scroll', onScroll, { passive: true })
  detachScroll = () => el.removeEventListener('scroll', onScroll)
})

onUnmounted(() => detachScroll?.())

const virtualRange = computed<VirtualRange | null>(() => {
  if (!virtualEnabled.value || itemSize.value <= 0) return null
  return computeVirtualRange({
    scrollOffset: scrollTop.value,
    viewportSize: viewportHeight.value,
    itemSize: itemSize.value,
    numItems: ctx.flatRows.value.length,
    numToleratedItems: virtualOptions.value?.numToleratedItems
  })
})

const visibleFlatRows = computed<FlatRow[]>(() => {
  const range = virtualRange.value
  if (!range) return ctx.flatRows.value
  return ctx.flatRows.value.slice(range.first, range.last + 1)
})

let lastLazyRange = ''
watch(virtualRange, range => {
  if (!range || !virtualOptions.value?.lazy) return
  const step = ctx.state.rows.value > 0 ? ctx.state.rows.value : Math.max(1, range.last - range.first + 1)
  const aligned = alignRangeToStep(range, step, ctx.flatRows.value.length)
  const signature = `${aligned.first}-${aligned.last}`
  if (signature === lastLazyRange) return
  lastLazyRange = signature
  ctx.emitEvent('lazy-load', aligned)
})

function keyFor(flatRow: FlatRow): string {
  if (flatRow.type === 'data' || flatRow.type === 'expansion') {
    return `${flatRow.type}-${String(getItemKey(flatRow.row, flatRow.dataIndex, ctx.props.dataKey))}`
  }
  return `${flatRow.type}-${String(flatRow.groupValue)}`
}
</script>
