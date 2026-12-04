<template>
  <tfoot v-if="hasFooter" class="g-datatable__tfoot">
    <!-- ColumnGroup 多级表尾 -->
    <template v-if="ctx.footerGroupRows.value.length > 0">
      <tr v-for="row in ctx.footerGroupRows.value" :key="row.uid" class="g-datatable__footer-row">
        <td
          v-for="cell in row.cells"
          :key="cell.uid"
          :rowspan="cell.props.rowspan"
          :colspan="cell.props.colspan"
          class="g-datatable__footer-cell"
          :class="cell.props.footerClass as any"
          :style="[columnDensityStyle(cell), cell.props.style as any, cell.props.footerStyle as any]"
        >
          <ColumnSlot v-if="cell.slots.footer" :density="cell.density?.value" :slot="cell.slots.footer" :scope="{ footer: cell.props.footer }" />
          <span v-else>{{ cell.props.footer }}</span>
        </td>
      </tr>
    </template>
    <!-- 平铺表尾 -->
    <tr v-else class="g-datatable__footer-row">
      <td
        v-for="column in ctx.bodyColumns.value"
        :key="column.uid"
        class="g-datatable__footer-cell"
        :class="column.props.footerClass as any"
        :style="[columnDensityStyle(column), column.props.style as any, column.props.footerStyle as any]"
      >
        <ColumnSlot v-if="column.slots.footer" :density="column.density?.value" :slot="column.slots.footer" :scope="{ footer: column.props.footer }" />
        <span v-else>{{ column.props.footer }}</span>
      </td>
    </tr>
  </tfoot>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import ColumnSlot from './ColumnSlot'
import { columnDensityStyle } from './columnRegistry'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'

const ctx = inject(G_DATA_TABLE_CONTEXT)!

const hasFooter = computed(() => {
  if (ctx.footerGroupRows.value.length > 0) return true
  return ctx.bodyColumns.value.some(column => column.props.footer !== undefined || column.slots.footer)
})
</script>
