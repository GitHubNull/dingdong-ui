<script setup lang="ts">
import { reactive, ref } from 'vue'
import GDataTable from '../../../src/components/ui/display/GDataTable.vue'
import GColumn from '../../../src/components/ui/display/GColumn.vue'
import GColumnGroup from '../../../src/components/ui/display/GColumnGroup.vue'
import GRow from '../../../src/components/ui/display/GRow.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const levels = { tight: '瘦皱', compact: '瘦小', normal: '健壮', relaxed: '丰满', loose: '丰硕' }
const density = reactive<Record<'table' | 'group' | 'row' | 'column', ContainerDensity | ''>>({ table: '', group: '', row: '', column: '' })
const controls = [
  { key: 'table', name: 'GDataTable' }, { key: 'group', name: 'GColumnGroup' },
  { key: 'row', name: 'GRow' }, { key: 'column', name: 'GColumn' }
] as const
const rows = [{ id: 1, name: '甲', score: 18 }, { id: 2, name: '乙', score: 27 }]
const clicks = ref(0)
</script>

<template>
  <section class="density-demo">
    <div class="controls">
      <label v-for="control in controls" :key="control.key" :data-density-structure="control.key === 'table' ? undefined : control.name">
        {{ control.name }}
        <select v-model="density[control.key]" :data-density-select="control.name">
          <option value="">undefined · {{ control.key === 'table' ? '原外观' : '继承上级' }}</option>
          <option v-for="(label, value) in levels" :key="value" :value="value">{{ label }} · {{ value }}</option>
        </select>
      </label>
    </div>
    <p>优先级：列 &gt; 行 &gt; 列组 &gt; 表格。全设 undefined 恢复原外观。表头首行只继承列组，次行继承行；第二列显式覆盖。表体直接列继承表格或列覆盖。</p>
    <p>槽内按钮未传 density，用于观察 ColumnSlot 在表头、表体、表尾的继承；点击计数 {{ clicks }}。</p>
    <div class="table-viewport">
      <GDataTable :value="rows" :density="density.table || undefined" data-key="id" show-gridlines data-density-target="GDataTable">
        <GColumnGroup type="header" :density="density.group || undefined">
          <GRow>
            <GColumn :colspan="3">
              <template #header><GButton data-density-probe="group-header" @click.stop="clicks++">列组继承</GButton></template>
            </GColumn>
          </GRow>
          <GRow :density="density.row || undefined">
            <GColumn header="名称"><template #header><GButton data-density-probe="row-header" @click.stop="clicks++">行继承</GButton></template></GColumn>
            <GColumn header="分数" :density="density.column || undefined"><template #header><GButton data-density-probe="column-header" @click.stop="clicks++">列覆盖</GButton></template></GColumn>
            <GColumn header="操作" />
          </GRow>
        </GColumnGroup>
        <GColumn field="name" header="名称" />
        <GColumn field="score" header="分数" :density="density.column || undefined">
          <template #body="{ data }"><GButton data-density-probe="column-body" @click.stop="clicks++">{{ data.score }}</GButton></template>
        </GColumn>
        <GColumn header="操作"><template #body><GButton data-density-probe="table-body" @click.stop="clicks++">表格继承</GButton></template></GColumn>
        <GColumnGroup type="footer" :density="density.group || undefined">
          <GRow :density="density.row || undefined">
            <GColumn footer="2 条"><template #footer><GButton data-density-probe="row-footer" @click.stop="clicks++">行继承</GButton></template></GColumn>
            <GColumn :density="density.column || undefined"><template #footer><GButton data-density-probe="column-footer" @click.stop="clicks++">列覆盖</GButton></template></GColumn>
            <GColumn footer="结束" />
          </GRow>
          <GRow><GColumn :colspan="3"><template #footer><GButton data-density-probe="group-footer" @click.stop="clicks++">列组继承</GButton></template></GColumn></GRow>
        </GColumnGroup>
      </GDataTable>
    </div>
  </section>
</template>

<style scoped>
.density-demo { display: grid; gap: 12px; min-width: 0; max-width: 100%; }
.controls { display: flex; flex-wrap: wrap; gap: 12px; }
label { display: grid; gap: 4px; min-width: 0; }
select { max-width: 100%; padding: 4px; border: 1px solid #94a3b8; border-radius: 4px; background: transparent; }
.table-viewport { min-width: 0; max-width: 100%; overflow: auto; }
p { margin: 0; overflow-wrap: anywhere; }
</style>
