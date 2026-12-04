<script setup lang="ts">
import { computed, ref } from 'vue'
import GTable from '../../../src/components/ui/display/GTable.vue'
import type { TableColumn } from '../../../src/components/ui/types/display'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const density = ref<ContainerDensity | ''>('')
const levels = { tight: '瘦皱', compact: '瘦小', normal: '健壮', relaxed: '丰满', loose: '丰硕' }
const zeroStart = ref(false)
const size = ref<'small' | 'medium' | 'large'>('medium')
const rows = Array.from({ length: 25 }, (_, i) => ({
  id: `row-${i + 1}`, name: `记录 ${String(i + 1).padStart(2, '0')}`, score: (i * 7) % 25
}))
const columns: TableColumn[] = [
  { key: 'name', dataIndex: 'name', title: '名称', sortable: true, width: '140px' },
  { key: 'score', dataIndex: 'score', title: '分数', sortable: true, width: '100px' }
]
const localPage = ref(1)
const localSize = ref(10)
const localKeys = ref<string[]>([])
const localEvents = ref(0)
const remotePage = ref(1)
const remoteSize = ref(10)
const remoteKeys = ref<string[]>([])
const remoteEvents = ref(0)
const remoteTotal = rows.length
const remoteSort = ref<{ key: string; order: 'asc' | 'desc' | null }>({ key: '', order: null })
// 仅 fixture 服务层排序、切片；GTable 使用 remote 契约，不重复分页。
const remoteRows = computed(() => {
  const result = [...rows]
  const { key, order } = remoteSort.value
  if (order) result.sort((a, b) => {
    const compare = key === 'score' ? a.score - b.score : a.name.localeCompare(b.name)
    return order === 'asc' ? compare : -compare
  })
  const first = (remotePage.value - 1) * remoteSize.value
  return result.slice(first, first + remoteSize.value)
})
function onRemoteSort(key: string, order: 'asc' | 'desc' | null) {
  remoteSort.value = { key, order }
}
function selectLocal(keys: (string | number)[]) { localKeys.value = keys.map(String) }
function selectRemote(keys: (string | number)[]) { remoteKeys.value = keys.map(String) }
</script>

<template>
  <section class="density-demo">
    <div class="controls">
      <label>GTable 密度
        <select v-model="density" data-density-select="GTable">
          <option value="">undefined · 原外观</option>
          <option v-for="(label, value) in levels" :key="value" :value="value">{{ label }} · {{ value }}</option>
        </select>
      </label>
      <label>独立 size
        <select v-model="size" data-size-select="GTable">
          <option>small</option><option>medium</option><option>large</option>
        </select>
      </label>
      <label><input v-model="zeroStart" type="checkbox" data-row-number-zero> rowNumberStart = 0</label>
    </div>
    <p>点击表头排序，再翻页选择；切换密度不重置页码或选择。勾选序号开关后，每页从 0 开始。</p>
    <h4>Local：完整 25 条，由 GTable 排序后分页</h4>
    <div class="table-viewport">
      <GTable
        v-model:current="localPage" v-model:page-size="localSize"
        :density="density || undefined" :size="size" :columns="columns" :data-source="rows"
        :selected-row-keys="localKeys" :row-number-start="zeroStart ? 0 : undefined"
        row-key="id" pagination pagination-mode="local" row-selection show-row-number
        table-layout="fixed" max-height="340px" data-density-target="GTable" data-pagination-mode="local"
        @selection-change="selectLocal" @page-change="localEvents++"
      />
    </div>
    <output data-pagination-status="local">第 {{ localPage }} 页 / 每页 {{ localSize }} 条；page-change {{ localEvents }} 次；已选 {{ localKeys.length }} 条：{{ localKeys.join(', ') || '无' }}</output>
    <h4>Remote：总计明确为 {{ remoteTotal }} 条，传入仅为当前页 {{ remoteRows.length }} 条</h4>
    <p>本地固定 fixture 模拟调用方的数据响应，不发网络请求；分页器仍为 GTable 内置 GPagination。</p>
    <div class="table-viewport">
      <GTable
        v-model:current="remotePage" v-model:page-size="remoteSize"
        :density="density || undefined" :size="size" :columns="columns" :data-source="remoteRows"
        :total="remoteTotal" :selected-row-keys="remoteKeys" :row-number-start="zeroStart ? 0 : undefined"
        row-key="id" pagination pagination-mode="remote" row-selection show-row-number
        table-layout="fixed" max-height="340px" data-density-target="GTable" data-pagination-mode="remote"
        @sort-change="onRemoteSort" @selection-change="selectRemote" @page-change="remoteEvents++"
      />
    </div>
    <output data-pagination-status="remote">第 {{ remotePage }} 页 / 总计 {{ remoteTotal }} 条；page-change {{ remoteEvents }} 次；跨页已选 {{ remoteKeys.length }} 条：{{ remoteKeys.join(', ') || '无' }}</output>
  </section>
</template>

<style scoped>
.density-demo { display: grid; gap: 12px; min-width: 0; max-width: 100%; }
.controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
label { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
select { max-width: 100%; padding: 4px; border: 1px solid #94a3b8; border-radius: 4px; background: transparent; }
.table-viewport { min-width: 0; max-width: 100%; overflow: auto; }
p, h4 { margin: 0; }
output { display: block; overflow-wrap: anywhere; font-size: 13px; }
</style>
