<script setup lang="ts">
import { ref } from 'vue'
import GTabs from '../../../src/components/ui/navigation/GTabs.vue'
import GTabPanel from '../../../src/components/ui/navigation/GTabPanel.vue'
import GDrawer from '../../../src/components/ui/navigation/GDrawer.vue'
import GBreadcrumb from '../../../src/components/ui/navigation/GBreadcrumb.vue'
import GPaginator from '../../../src/components/ui/navigation/GPaginator.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ContainerDensity, ControlDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const containerDensity = ref<ContainerDensity>()
const controlDensity = ref<ControlDensity>()
const activeTab = ref('requests')
const tabs = [
  { name: 'requests', label: '请求' },
  { name: 'responses', label: '响应' }
]
const drawerOpen = ref(false)
const breadcrumbItems = [
  { label: '工作台', href: '#' },
  { label: '项目', href: '#' },
  { label: '扫描记录' }
]
const pageFirst = ref(0)
const pageRows = ref(10)
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>导航容器密度（五档）
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>导航功能组件密度（七档）
        <select v-model="controlDensity" data-density-select="control">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
    </div>

    <section>
      <h3>GTabs / GTabPanel · 标签容器</h3>
      <GTabs v-model="activeTab" :tabs="tabs" :density="containerDensity" data-density-target="GTabs">
        <GTabPanel name="requests" :active-tab="activeTab" :density="containerDensity" data-density-target="GTabPanel">
          <p class="text-sm">请求列表内容</p>
        </GTabPanel>
        <GTabPanel name="responses" :active-tab="activeTab" :density="containerDensity">
          <p class="text-sm">响应详情内容</p>
        </GTabPanel>
      </GTabs>
    </section>

    <section>
      <h3>GBreadcrumb · 面包屑（七档）</h3>
      <GBreadcrumb :items="breadcrumbItems" :density="controlDensity" data-density-target="GBreadcrumb" />
    </section>

    <section>
      <h3>GPaginator · 分页器（七档）</h3>
      <GPaginator v-model:first="pageFirst" v-model:rows="pageRows" :total-records="128"
        :rows-per-page-options="[10, 20, 50]" :density="controlDensity" data-density-target="GPaginator" />
    </section>

    <section>
      <h3>GDrawer · 抽屉（五档，Teleport 后仍继承）</h3>
      <GButton size="sm" @click="drawerOpen = true">打开抽屉</GButton>
      <GDrawer v-model="drawerOpen" title="扫描配置" :density="containerDensity" data-density-target="GDrawer">
        <p class="text-sm">抽屉头部、正文与页脚的内边距随档位变化。</p>
        <template #footer><GButton size="sm" @click="drawerOpen = false">完成</GButton></template>
      </GDrawer>
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
