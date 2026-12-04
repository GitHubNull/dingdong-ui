<script setup lang="ts">
import { ref } from 'vue'
import GVirtualList from '../../../src/components/ui/display/GVirtualList.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const density = ref<ContainerDensity | ''>('')
const levels = { tight: '瘦皱', compact: '瘦小', normal: '健壮', relaxed: '丰满', loose: '丰硕' }
const exactHeight = ref(false)
const list = ref<{ scrollToIndex: (index: number) => void } | null>(null)
const items = Array.from({ length: 1000 }, (_, i) => ({ id: i, label: `记录 ${i + 1}` }))
const positions = [{ index: 0, label: '首 · 1' }, { index: 499, label: '中 · 500' }, { index: 999, label: '尾 · 1000' }]
const requested = ref(0)
function jump(index: number) {
  requested.value = index
  list.value?.scrollToIndex(index)
}
</script>

<template>
  <section class="density-demo">
    <div class="controls">
      <label>GVirtualList
        <select v-model="density" data-density-select="GVirtualList">
          <option value="">undefined · 原外观</option>
          <option v-for="(label, value) in levels" :key="value" :value="value">{{ label }} · {{ value }}</option>
        </select>
      </label>
      <label><input v-model="exactHeight" type="checkbox" data-exact-row-height> 显式 rowHeight = 112</label>
      <button v-for="position in positions" :key="position.index" type="button" :data-scroll-index="position.index" @click="jump(position.index)">{{ position.label }}</button>
    </div>
    <p>1000 条固定 fixture；先滚到中部/底部再动态切档，观察定位和末行。显式高度优先；undefined 且未指定高度时使用组件原默认值。</p>
    <output>最近调用 scrollToIndex({{ requested }})；目标行 {{ requested + 1 }}</output>
    <GVirtualList
      ref="list" :items="items" item-key="id" :density="density || undefined"
      :row-height="exactHeight ? 112 : undefined" :height="260"
      class="viewport" data-density-target="GVirtualList"
    >
      <template #row="{ item, index, rowHeight, rowStyle }">
        <!-- 密度分支已有外层行盒和 padding；内层只占剩余空间，旧分支则占完整步长。 -->
        <div
          class="virtual-row" :data-row-index="index" :data-effective-row-height="rowHeight"
          :style="[rowStyle, { height: `calc(${rowHeight}px - 2 * var(--g-virtual-list-density-py, 0px))` }]"
        >
          <span>{{ item.label }}</span><small>{{ rowHeight }}px</small>
        </div>
      </template>
    </GVirtualList>
  </section>
</template>

<style scoped>
.density-demo { display: grid; gap: 12px; min-width: 0; max-width: 100%; }
.controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
label { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
select, button { max-width: 100%; padding: 4px 6px; border: 1px solid #94a3b8; border-radius: 4px; background: transparent; }
.viewport { min-width: 0; max-width: 100%; border: 1px solid #94a3b8; }
.virtual-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; border-bottom: 1px solid #cbd5e1; }
.virtual-row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.virtual-row small { flex: none; }
p { margin: 0; }
</style>
