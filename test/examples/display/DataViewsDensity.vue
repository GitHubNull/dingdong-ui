<script setup lang="ts">
import { ref } from 'vue'
import GOrderList from '../../../src/components/ui/display/GOrderList.vue'
import GDataView from '../../../src/components/ui/display/GDataView.vue'
import GTree from '../../../src/components/ui/display/GTree.vue'
import GPickList from '../../../src/components/ui/display/GPickList.vue'
import GOrganizationChart from '../../../src/components/ui/display/GOrganizationChart.vue'
import type { ContainerDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const density = ref<ContainerDensity>()

const orderItems = ref([
  { id: 1, name: '请求拦截' }, { id: 2, name: '参数篡改' }, { id: 3, name: '响应分析' }
])
const dataViewItems = [
  { id: 1, name: '扫描任务 A', status: '运行中' },
  { id: 2, name: '扫描任务 B', status: '已完成' }
]
const treeNodes = [
  { key: 'root', label: '接口集合', children: [
    { key: 'auth', label: '认证接口', children: [{ key: 'login', label: '登录' }] },
    { key: 'user', label: '用户接口' }
  ] }
]
const expandedKeys = ref<Record<string, boolean>>({ root: true, auth: true })
const picklistModel = ref<[any[], any[]]>([
  [{ id: 1, name: '待选规则一' }, { id: 2, name: '待选规则二' }],
  [{ id: 3, name: '已选规则' }]
])
const orgValue = {
  key: 'ceo', label: '安全团队', children: [
    { key: 'dev', label: '开发组' },
    { key: 'ops', label: '运营组' }
  ]
}
</script>

<template>
  <div class="density-demo">
    <label>数据展示容器密度（五档）
      <select v-model="density" data-density-select="container">
        <option :value="undefined">未设置（旧外观）</option>
        <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
      </select>
    </label>

    <section>
      <h3>GOrderList · 可排序列表</h3>
      <GOrderList data-density-target="GOrderList" v-model="orderItems" :density="density" data-key="id" />
    </section>

    <section>
      <h3>GDataView · 数据视图（列表 / 网格）</h3>
      <GDataView data-density-target="GDataView" :value="dataViewItems" :density="density" data-key="id">
        <template #list="{ items }">
          <div v-for="item in items" :key="item.id" class="density-demo__dataview-item">
            {{ item.name }} · {{ item.status }}
          </div>
        </template>
      </GDataView>
    </section>

    <section>
      <h3>GTree · 树形结构</h3>
      <GTree data-density-target="GTree" v-model:expanded-keys="expandedKeys" :value="treeNodes" :density="density" />
    </section>

    <section>
      <h3>GPickList · 穿梭框</h3>
      <GPickList data-density-target="GPickList" v-model="picklistModel" :density="density" data-key="id">
        <template #sourceheader><span class="ml-1.5">待选规则</span></template>
        <template #targetheader><span class="ml-1.5">已选规则</span></template>
      </GPickList>
    </section>

    <section>
      <h3>GOrganizationChart · 组织架构</h3>
      <GOrganizationChart data-density-target="GOrganizationChart" :value="orgValue" :density="density" collapsible />
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__dataview-item { padding: 8px; border-bottom: 1px solid #e2e8f0; }
</style>
