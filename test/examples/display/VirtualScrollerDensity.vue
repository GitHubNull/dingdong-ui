<script setup lang="ts">
import { computed, ref } from 'vue'
import GVirtualScroller from '../../../src/components/ui/display/GVirtualScroller.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const density = ref<ContainerDensity | ''>('')
const levels = { tight: '瘦皱', compact: '瘦小', normal: '健壮', relaxed: '丰满', loose: '丰硕' }
const exactSize = ref(false)
const loading = ref(false)
const scroller = ref<{ scrollToIndex: (index: number) => void } | null>(null)
const items = Array.from({ length: 1000 }, (_, i) => ({ id: i, label: `项目 ${i + 1}` }))
// 旧版 VirtualScroller 需要调用方提供 itemSize；无 density 的基准使用 50px。
const itemSize = computed(() => exactSize.value ? 112 : density.value ? undefined : 50)
const positions = [{ index: 0, label: '首 · 1' }, { index: 499, label: '中 · 500' }, { index: 999, label: '尾 · 1000' }]
const requested = ref(0)
function jump(index: number) {
  requested.value = index
  scroller.value?.scrollToIndex(index)
}
</script>

<template>
  <section class="density-demo">
    <div class="controls">
      <label>GVirtualScroller
        <select v-model="density" data-density-select="GVirtualScroller">
          <option value="">undefined · 原外观</option>
          <option v-for="(label, value) in levels" :key="value" :value="value">{{ label }} · {{ value }}</option>
        </select>
      </label>
      <label><input v-model="exactSize" type="checkbox" data-exact-item-size> 显式 itemSize = 112</label>
      <label><input v-model="loading" type="checkbox"> loader 槽</label>
      <button v-for="position in positions" :key="position.index" type="button" :data-scroll-index="position.index" @click="jump(position.index)">{{ position.label }}</button>
    </div>
    <p>1000 条固定数据。密度模式不传 itemSize，采用组件有效步长；undefined 基准显式传旧用法的 50px，避免零步长。中部与尾部可直接切档。</p>
    <output>最近调用 scrollToIndex({{ requested }})；目标项目 {{ requested + 1 }}</output>
    <GVirtualScroller
      ref="scroller" :items="items" :density="density || undefined" :item-size="itemSize"
      :loading="loading" show-loader scroll-height="260px" class="viewport" data-density-target="GVirtualScroller"
    >
      <template #item="{ item, options }">
        <div
          class="virtual-row" :data-row-index="options.index" :data-effective-row-height="options.rowHeight"
          :style="[options.rowStyle, { height: `calc(${options.rowHeight}px - 2 * var(--g-virtual-scroller-density-py, 0px))` }]"
        >
          <span>{{ item.label }}</span><small>{{ options.rowHeight }}px</small>
        </div>
      </template>
      <template #loader="{ options }">
        <div
          class="virtual-row" :data-row-index="options.index" :data-effective-row-height="options.rowHeight"
          :style="[options.rowStyle, { height: `calc(${options.rowHeight}px - 2 * var(--g-virtual-scroller-density-py, 0px))` }]"
        >正在加载 {{ options.index + 1 }} · {{ options.rowHeight }}px</div>
      </template>
    </GVirtualScroller>
  </section>
</template>

<style scoped>
.density-demo { display: grid; gap: 12px; min-width: 0; max-width: 100%; }
.controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
label { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
select, button { max-width: 100%; padding: 4px 6px; border: 1px solid #94a3b8; border-radius: 4px; background: transparent; }
.viewport { min-width: 0; max-width: 100%; border: 1px solid #94a3b8; }
.virtual-row { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; border-bottom: 1px solid #cbd5e1; }
.virtual-row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.virtual-row small { flex: none; }
p { margin: 0; }
</style>
