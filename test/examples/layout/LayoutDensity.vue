<script setup lang="ts">
import { ref } from 'vue'
import GStack from '../../../src/components/ui/layout/GStack.vue'
import GGrid from '../../../src/components/ui/layout/GGrid.vue'
import GSpacer from '../../../src/components/ui/layout/GSpacer.vue'
import GSplitter from '../../../src/components/ui/layout/GSplitter.vue'
import GPageLayout from '../../../src/components/ui/layout/GPageLayout.vue'
import GViewStack from '../../../src/components/ui/layout/GViewStack.vue'
import GViewStackItem from '../../../src/components/ui/layout/GViewStackItem.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const density = ref<ContainerDensity>()
const activeView = ref<string | number>('first')
const split = ref(50)
const box = 'rounded border border-blue-200 bg-blue-50 px-3 py-1 text-sm text-blue-800 whitespace-nowrap'
</script>

<template>
  <div class="density-demo">
    <label>布局容器密度（五档）
      <select v-model="density" data-density-select="container">
        <option :value="undefined">未设置（旧外观）</option>
        <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
      </select>
    </label>

    <section>
      <h3>GStack · 行/列间距</h3>
      <GStack data-density-target="GStack" :density="density" direction="row" wrap>
        <span v-for="i in 4" :key="i" :class="box">行项目 {{ i }}</span>
      </GStack>
      <GStack data-density-target="GStack" :density="density" direction="column" class="mt-3">
        <span v-for="i in 3" :key="i" :class="box">列项目 {{ i }}</span>
      </GStack>
    </section>

    <section>
      <h3>GSpacer · 五档主轴最小占位（空间不足时不被挤没）</h3>
      <GStack direction="row" class="w-full">
        <span :class="box">左侧</span>
        <GSpacer data-density-target="GSpacer" :density="density" />
        <span :class="box">右侧</span>
      </GStack>
      <GStack direction="row" class="w-full">
        <span :class="box">空间不足时</span>
        <GSpacer data-density-target="GSpacer" :density="density" />
        <span :class="box">仍然保留最小占位的一段很长很长的文本</span>
      </GStack>
    </section>

    <section>
      <h3>GGrid · 网格间距</h3>
      <GGrid data-density-target="GGrid" :density="density" :cols="3">
        <span v-for="i in 6" :key="i" :class="box">格 {{ i }}</span>
      </GGrid>
    </section>

    <section>
      <h3>GSplitter · 面板内部留白（拖拽比例不受影响）</h3>
      <GSplitter data-density-target="GSplitter" :density="density" :split="split" class="density-demo__splitter" @update:split="split = $event">
        <template #first><div class="p-2 text-sm">面板 A：{{ Math.round(split) }}%</div></template>
        <template #second><div class="p-2 text-sm">面板 B：{{ Math.round(100 - split) }}%</div></template>
      </GSplitter>
    </section>

    <section>
      <h3>GViewStack / GViewStackItem · 惰性视图保留状态</h3>
      <div class="flex gap-2">
        <GButton size="sm" @click="activeView = 'first'">视图一</GButton>
        <GButton size="sm" variant="secondary" @click="activeView = 'second'">视图二</GButton>
      </div>
      <GViewStack data-density-target="GViewStack" v-model="activeView" lazy>
        <GViewStackItem data-density-target="GViewStackItem" name="first"><p class="text-sm">视图一内容</p></GViewStackItem>
        <GViewStackItem name="second"><p class="text-sm">视图二（lazy，首次激活才挂载）</p></GViewStackItem>
      </GViewStack>
    </section>

    <section>
      <h3>GPageLayout · 页面骨架</h3>
      <GPageLayout data-density-target="GPageLayout" :density="density" class="density-demo__page">
        <template #header><div class="p-2 text-sm font-medium">页头</div></template>
        <template #aside><div class="p-2 text-sm text-gray-600">侧栏</div></template>
        <div class="p-2 text-sm">页面主体</div>
      </GPageLayout>
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__splitter { height: 120px; border: 1px solid #e2e8f0; border-radius: 6px; }
.density-demo__page { border: 1px solid #e2e8f0; border-radius: 6px; }
</style>
