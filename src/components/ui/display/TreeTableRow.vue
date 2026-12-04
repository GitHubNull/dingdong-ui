<template>
  <tr
    class="g-treetable__row"
    :class="rowClasses"
    :data-g-row-index="focusIndex ?? undefined"
    :tabindex="focusIndex == null ? undefined : ctx.keyboard.tabindexFor(focusIndex)"
    :aria-selected="ctx.props.selectionMode ? ctx.isSelected(flat.key) : undefined"
    @focus="onFocus"
    @keydown="onKeydown"
    @click="ctx.onRowClick($event, flat)"
    @dblclick="ctx.onRowDblClick($event, flat)"
    @contextmenu="ctx.onRowContextMenu($event, flat)"
  >
    <td
      v-for="column in ctx.bodyColumns.value"
      :key="column.uid"
      :class="bodyCellClasses(column)"
      :style="bodyCellStyle(column)"
    >
      <!-- 专用选择列 -->
      <span v-if="column.props.selectionMode" class="g-treetable__selection-cell">
        <input
          :type="column.props.selectionMode === 'single' ? 'radio' : 'checkbox'"
          class="g-treetable__checkbox"
          :name="column.props.selectionMode === 'single' ? 'g-treetable-radio' : undefined"
          :checked="ctx.isSelected(flat.key)"
          :aria-label="t('ui.treeTable.selectRow')"
          @click.stop
          @change="ctx.onCheckToggle($event, flat)"
        />
      </span>
      <span v-else class="g-treetable__cell-content" :style="contentStyle(column)">
        <!-- 首个数据列：展开器 + checkbox 模式选择框 -->
        <template v-if="column.uid === ctx.firstDataColumnUid.value">
          <button
            v-if="hasChildren"
            type="button"
            class="g-treetable__toggler"
            :aria-label="expanded ? t('ui.treeTable.collapse') : t('ui.treeTable.expand')"
            :aria-expanded="expanded"
            @click.stop="ctx.toggleExpand(flat)"
          >
            <RiArrowDownSLine v-if="expanded" size="16" />
            <RiArrowRightSLine v-else size="16" />
          </button>
          <span v-else class="g-treetable__toggler-spacer" />
          <input
            v-if="ctx.props.selectionMode === 'checkbox'"
            ref="partialRef"
            type="checkbox"
            class="g-treetable__checkbox"
            :checked="selected"
            :aria-label="t('ui.treeTable.selectRow')"
            @click.stop
            @change="ctx.onCheckToggle($event, flat)"
          />
        </template>
        <ColumnSlot
          v-if="column.slots.body"
          :density="column.density?.value"
          :slot="column.slots.body"
          :scope="bodyScope(column)"
        />
        <template v-else>{{ cellText(column) }}</template>
      </span>
    </td>
  </tr>
</template>

<script setup lang="ts">
import { computed, inject, watchEffect, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiArrowDownSLine, RiArrowRightSLine } from '@remixicon/vue'
import ColumnSlot from './ColumnSlot'
import { G_TREE_TABLE_CONTEXT } from './treeTableContext'
import type { FlatTreeNode } from './treeUtils'
import { resolveFieldValue } from './listUtils'
import { columnDensityStyle, type GColumnInstance } from './columnRegistry'

const { t } = useI18n()
const props = withDefaults(defineProps<{ flat: FlatTreeNode; focusIndex?: number | null }>(), {
  focusIndex: null
})
const ctx = inject(G_TREE_TABLE_CONTEXT)!

function onFocus(): void {
  if (props.focusIndex == null) return
  ctx.keyboard.onRowFocus(props.focusIndex)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.focusIndex == null) return
  ctx.keyboard.handleKeydown(event, props.focusIndex)
}

const expanded = computed(() => ctx.isExpanded(props.flat.key))
const selected = computed(() => ctx.isSelected(props.flat.key))
const partialSelected = computed(() => ctx.isPartialSelected(props.flat.key))
const hasChildren = computed(() => (props.flat.node.children?.length ?? 0) > 0)

const rowClasses = computed(() => ({
  'g-treetable__row--selected': ctx.props.selectionMode !== undefined && selected.value,
  'g-treetable__row--partial': ctx.props.selectionMode !== undefined && partialSelected.value,
  'g-treetable__row--hoverable': ctx.props.rowHover,
  'g-treetable__row--context-selected': ctx.isContextSelected(props.flat)
}))

function bodyCellClasses(column: GColumnInstance) {
  const bodyClass = column.props.bodyClass as any
  return [
    'g-treetable__cell',
    column.props.class as any,
    typeof bodyClass === 'function' ? bodyClass(props.flat.node) : bodyClass,
    {
      'g-treetable__cell--frozen': !!column.props.frozen,
      'g-treetable__cell--frozen-right': column.props.frozen && column.props.alignFrozen === 'right'
    }
  ]
}

function frozenStyle(column: GColumnInstance): Record<string, string> | undefined {
  if (!column.props.frozen) return undefined
  const offset = ctx.frozenOffsets.value.get(column.props) ?? 0
  return column.props.alignFrozen === 'right' ? { right: `${offset}px` } : { left: `${offset}px` }
}

function bodyCellStyle(column: GColumnInstance): any {
  return [columnDensityStyle(column), column.props.style as any, column.props.bodyStyle as any, frozenStyle(column)]
}

function contentStyle(column: GColumnInstance): Record<string, string> | undefined {
  if (column.uid !== ctx.firstDataColumnUid.value) return undefined
  return { paddingLeft: `${props.flat.level * (ctx.props.indentation ?? 16)}px` }
}

function bodyScope(column: GColumnInstance) {
  return {
    node: props.flat.node,
    data: props.flat.node.data,
    field: column.props.field,
    index: props.flat.indexPath[props.flat.indexPath.length - 1],
    level: props.flat.level,
    expanded: expanded.value,
    selected: selected.value,
    partialSelected: partialSelected.value
  }
}

function cellText(column: GColumnInstance): string {
  const value = resolveFieldValue(props.flat.node, column.props.field)
  return value === undefined || value === null ? '' : String(value)
}

// checkbox 半选态需要 DOM 属性同步
const partialRef = ref<HTMLInputElement | null>(null)
watchEffect(() => {
  if (partialRef.value) partialRef.value.indeterminate = partialSelected.value
})
</script>
