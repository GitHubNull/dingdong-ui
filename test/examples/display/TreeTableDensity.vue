<script setup lang="ts">
import { reactive, ref } from 'vue'
import GTreeTable from '../../../src/components/ui/display/GTreeTable.vue'
import GColumn from '../../../src/components/ui/display/GColumn.vue'
import GColumnGroup from '../../../src/components/ui/display/GColumnGroup.vue'
import GRow from '../../../src/components/ui/display/GRow.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'
import type { TreeExpandedKeys } from '../../../src/components/ui/types/tree'

const levels = { tight: '瘦皱', compact: '瘦小', normal: '健壮', relaxed: '丰满', loose: '丰硕' }
const density = reactive<Record<'table' | 'group' | 'row' | 'column', ContainerDensity | ''>>({ table: '', group: '', row: '', column: '' })
const controls = [
  { key: 'table', name: 'GTreeTable' }, { key: 'group', name: 'GColumnGroup' },
  { key: 'row', name: 'GRow' }, { key: 'column', name: 'GColumn' }
] as const
const expanded = ref<TreeExpandedKeys>({ root: true })
const nodes = [{ key: 'root', data: { name: '资料', count: 2 }, children: [
  { key: 'a', data: { name: '设计', count: 3 } },
  { key: 'b', data: { name: '测试', count: 5 } }
] }]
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
    <p>列 &gt; 行 &gt; 列组 &gt; 表格。全部 undefined 为原外观；逐级取消覆盖，观察实际单元格与槽内按钮。点击计数 {{ clicks }}。</p>
    <p>列组定位：应有两行分组表头与两行表尾；若仅出现平铺表头，说明组件尚未消费列组注册，不能视为该项已覆盖。</p>
    <div class="table-viewport">
      <GTreeTable v-model:expanded-keys="expanded" :value="nodes" :density="density.table || undefined" show-gridlines data-density-target="GTreeTable">
        <GColumnGroup type="header" :density="density.group || undefined">
          <GRow><GColumn :colspan="3"><template #header><GButton data-density-probe="tree-group-header" @click.stop="clicks++">列组继承</GButton></template></GColumn></GRow>
          <GRow :density="density.row || undefined">
            <GColumn header="节点"><template #header><GButton data-density-probe="tree-row-header" @click.stop="clicks++">行继承</GButton></template></GColumn>
            <GColumn header="数量" :density="density.column || undefined"><template #header><GButton data-density-probe="tree-column-header" @click.stop="clicks++">列覆盖</GButton></template></GColumn>
            <GColumn header="操作" />
          </GRow>
        </GColumnGroup>
        <GColumn field="data.name" header="节点" />
        <GColumn field="data.count" header="数量" :density="density.column || undefined">
          <template #body="{ node }"><GButton data-density-probe="tree-column-body" @click.stop="clicks++">{{ node.data.count }}</GButton></template>
        </GColumn>
        <GColumn header="操作"><template #body><GButton data-density-probe="tree-table-body" @click.stop="clicks++">继承</GButton></template></GColumn>
        <GColumnGroup type="footer" :density="density.group || undefined">
          <GRow :density="density.row || undefined">
            <GColumn footer="行"><template #footer><GButton data-density-probe="tree-row-footer" @click.stop="clicks++">行继承</GButton></template></GColumn>
            <GColumn :density="density.column || undefined"><template #footer><GButton data-density-probe="tree-column-footer" @click.stop="clicks++">列覆盖</GButton></template></GColumn>
            <GColumn footer="结束" />
          </GRow>
          <GRow><GColumn :colspan="3"><template #footer><GButton data-density-probe="tree-group-footer" @click.stop="clicks++">列组继承</GButton></template></GColumn></GRow>
        </GColumnGroup>
      </GTreeTable>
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
