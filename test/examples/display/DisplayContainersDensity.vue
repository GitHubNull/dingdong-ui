<script setup lang="ts">
import { ref } from 'vue'
import GCard from '../../../src/components/ui/display/GCard.vue'
import GPanel from '../../../src/components/ui/display/GPanel.vue'
import GAccordion from '../../../src/components/ui/display/GAccordion.vue'
import GToolbar from '../../../src/components/ui/display/GToolbar.vue'
import GStatusBar from '../../../src/components/ui/display/GStatusBar.vue'
import GPanelHeader from '../../../src/components/ui/display/GPanelHeader.vue'
import GTimeline from '../../../src/components/ui/display/GTimeline.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const density = ref<ContainerDensity>()
const flush = ref(false)
const exactGap = ref(false)
const accordionItems = [
  { key: 'a', title: '第一项', content: '手风琴内容，支持键盘 Enter / Space 展开。' },
  { key: 'b', title: '第二项', content: '普通文字字号不随 density 改变。' }
]
const timelineItems = [
  { label: '提交代码' }, { label: '评审通过' }, { label: '发布上线' }
]
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>展示容器密度（五档）
        <select v-model="density" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label><input v-model="flush" type="checkbox">GCard bodyPadding=false（零留白优先于密度）</label>
      <label><input v-model="exactGap" type="checkbox">GToolbar gap=0（精确属性优先）</label>
    </div>

    <GCard data-density-target="GCard" :density="density" title="GCard · 卡片" :body-padding="!flush">
      卡片正文：header / body / footer 都消费密度 token。
      <template #extra><GButton size="sm">操作</GButton></template>
      <template #footer><span class="text-xs text-gray-500">卡片页脚</span></template>
    </GCard>

    <GPanel data-density-target="GPanel" :density="density" header="GPanel · 可折叠面板" collapsible>
      面板内容；点击操作区按钮不会误折叠。
      <template #actions><GButton size="sm" variant="secondary" @click.stop>面板操作</GButton></template>
    </GPanel>

    <GPanelHeader data-density-target="GPanelHeader" :density="density" title="GPanelHeader · 输入" stats="4 字符 · 4 字节">
      <template #actions><GButton size="sm">清空</GButton></template>
    </GPanelHeader>

    <GAccordion data-density-target="GAccordion" :density="density" :items="accordionItems" />

    <GToolbar data-density-target="GToolbar" :density="density" :gap="exactGap ? 0 : undefined">
      <template #left><GButton size="sm">左</GButton><GButton size="sm" variant="secondary">工具</GButton></template>
      <template #right><GButton size="sm" variant="secondary">右</GButton></template>
    </GToolbar>

    <GStatusBar data-density-target="GStatusBar" :density="density">
      <template #left><span>就绪</span></template>
      <template #right><span>UTF-8</span><span>行 12</span></template>
    </GStatusBar>

    <GTimeline data-density-target="GTimeline" :density="density" :value="timelineItems">
      <template #opposite="{ index }"><span class="text-xs text-gray-400">步骤 {{ index + 1 }}</span></template>
    </GTimeline>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 16px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
