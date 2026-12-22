<template>
  <!-- 冻结行独立 tbody：scrollable 时整段 sticky 吸附在表头下方 -->
  <tbody v-if="frozenRows.length > 0" ref="frozenTbodyEl" class="g-datatable__frozen-tbody">
    <DataTableRow
      v-for="(row, index) in frozenRows"
      :key="`frozen-${index}`"
      :flat-row="{ type: 'data', row, index, dataIndex: index, level: 0 }"
      frozen
      :item-size="itemSize"
    />
  </tbody>
  <tbody ref="tbodyEl" class="g-datatable__tbody">
    <tr v-if="virtualRange && virtualRange.paddingStart > 0" class="g-datatable__spacer-row" aria-hidden="true">
      <td :colspan="ctx.totalColspan.value" :style="{ height: `${virtualRange.paddingStart}px` }" />
    </tr>
    <template v-for="entry in keyedVisibleRows" :key="entry.key">
      <DataTableRow
        v-if="entry.flatRow.type === 'data'"
        :flat-row="entry.flatRow"
        :item-size="itemSize"
        :focus-index="ctx.keyboard.focusIndexFor(entry.flatRow)"
      />
      <tr v-else-if="entry.flatRow.type === 'expansion'" class="g-datatable__expansion-row">
        <DataTableCell :colspan="ctx.totalColspan.value" :density="ctx.density.level.value" :item-size="itemSize" :gridlines="ctx.props.showGridlines">
          <ColumnSlot
            v-if="ctx.slots.expansion"
            :slot="ctx.slots.expansion"
            :scope="{ data: entry.flatRow.row, index: entry.flatRow.dataIndex }"
          />
        </DataTableCell>
      </tr>
      <tr v-else-if="entry.flatRow.type === 'group'" class="g-datatable__group-header-row">
        <DataTableCell :colspan="ctx.totalColspan.value" :density="ctx.density.level.value" :item-size="itemSize" :gridlines="ctx.props.showGridlines">
          <button
            v-if="entry.flatRow.expandable"
            type="button"
            class="g-datatable__group-toggler"
            :aria-label="entry.flatRow.expanded ? t('ui.dataTable.collapseRow') : t('ui.dataTable.expandRow')"
            @click="ctx.state.toggleGroupExpansion(entry.flatRow.groupValue, $event)"
          >
            <DdChevronDown v-if="entry.flatRow.expanded" size="16" />
            <DdChevronRight v-else size="16" />
          </button>
          <ColumnSlot
            v-if="ctx.slots.groupheader"
            :slot="ctx.slots.groupheader"
            :scope="{ data: entry.flatRow.row, value: entry.flatRow.groupValue, field: groupFieldName }"
          />
          <span v-else>{{ entry.flatRow.groupValue }}</span>
        </DataTableCell>
      </tr>
      <tr v-else-if="entry.flatRow.type === 'groupFooter'" class="g-datatable__group-footer-row">
        <DataTableCell :colspan="ctx.totalColspan.value" :density="ctx.density.level.value" :item-size="itemSize" :gridlines="ctx.props.showGridlines">
          <ColumnSlot
            v-if="ctx.slots.groupfooter"
            :slot="ctx.slots.groupfooter"
            :scope="{ data: entry.flatRow.row, value: entry.flatRow.groupValue, field: groupFieldName }"
          />
        </DataTableCell>
      </tr>
    </template>
    <tr v-if="virtualRange && virtualRange.paddingEnd > 0" class="g-datatable__spacer-row" aria-hidden="true">
      <td :colspan="ctx.totalColspan.value" :style="{ height: `${virtualRange.paddingEnd}px` }" />
    </tr>
    <tr v-if="ctx.flatRows.value.length === 0" class="g-datatable__empty-row">
      <DataTableCell :colspan="ctx.totalColspan.value" :density="ctx.density.level.value" :item-size="itemSize" :gridlines="ctx.props.showGridlines">
        <ColumnSlot v-if="ctx.slots.empty" :slot="ctx.slots.empty" :scope="{}" />
        <span v-else>{{ ctx.props.emptyMessage ?? t('ui.dataTable.empty') }}</span>
      </DataTableCell>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, onMounted, onUpdated, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdChevronDown, DdChevronRight } from '../icon/ddCompatIcons'
import ColumnSlot from './ColumnSlot'
import DataTableRow from './DataTableRow.vue'
import DataTableCell from './DataTableCell.vue'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'
import type { FlatRow } from './dataTableRows'
import { getItemKey } from './listUtils'
import { useDataTableVirtual } from './dataTableVirtual'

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

const { itemSize, virtualRange, visibleFlatRows, scrollToIndex } = useDataTableVirtual(ctx)

function keyFor(flatRow: FlatRow): string {
  if (flatRow.type === 'data' || flatRow.type === 'expansion') {
    return `${flatRow.type}-${String(getItemKey(flatRow.row, flatRow.dataIndex, ctx.props.dataKey))}`
  }
  return `${flatRow.type}-${String(flatRow.groupValue)}`
}

const keyedVisibleRows = computed(() => visibleFlatRows.value.map(flatRow => ({ key: keyFor(flatRow), flatRow })))
defineExpose({ scrollToIndex })

// 冻结行段吸附位置：top = 表头实测高度（对齐 PrimeVue updateFrozenRowStickyPosition，
// 仅在 mounted/updated 同步，表头高度随渲染变化时随之更新）
const frozenRows = computed(() => ctx.props.frozenValue ?? [])
const frozenTbodyEl = ref<HTMLElement | null>(null)
function syncFrozenStickyTop() {
  const el = frozenTbodyEl.value
  if (!el) return
  const thead = el.previousElementSibling
  el.style.top = thead?.classList.contains('g-datatable__thead') ? `${(thead as HTMLElement).offsetHeight}px` : '0px'
}
onMounted(syncFrozenStickyTop)
onUpdated(syncFrozenStickyTop)

</script>
