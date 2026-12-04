<script setup lang="ts">
import { ref } from 'vue'
import GSpeedDial from '../../../src/components/ui/feedback/GSpeedDial.vue'
import GRadialMenu from '../../../src/components/ui/feedback/GRadialMenu.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ControlDensity } from '../../../src/components/ui/types/density'

const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const density = ref<ControlDensity>()
const dialVisible = ref(false)
const radialRef = ref<InstanceType<typeof GRadialMenu>>()
const dialModel = [
  { label: '复制', command: () => {} },
  { label: '粘贴', command: () => {} },
  { label: '删除', command: () => {} }
]
const radialItems = [
  { label: '拦截', items: [{ label: '启用' }, { label: '停用' }] },
  { label: '重放' },
  { label: '清除' }
]
const lastAction = ref('尚未触发')
</script>

<template>
  <div class="density-demo">
    <label>几何菜单密度（七档，盒尺寸 / 半径 / 间距同步）
      <select v-model="density" data-density-select="control">
        <option :value="undefined">未设置（旧外观）</option>
        <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
      </select>
    </label>

    <section>
      <h3>GSpeedDial · 按钮盒与项间距随档位</h3>
      <GSpeedDial data-density-target="GSpeedDial" v-model:visible="dialVisible" :model="dialModel" :density="density" direction="up" />
    </section>

    <section>
      <h3>GRadialMenu · 右键呼出，环宽与轮毂随档位</h3>
      <GButton size="sm" variant="secondary" @click="radialRef?.open()">直接打开径向菜单</GButton>
      <GRadialMenu ref="radialRef" data-density-target="GRadialMenu" :items="radialItems" :density="density"
        class="density-demo__radial-host" @select="lastAction = '选择了径向菜单项'">
        <div class="density-demo__radial-area">在此区域点击右键也可呼出径向菜单</div>
      </GRadialMenu>
      <output aria-live="polite">{{ lastAction }}</output>
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__radial-area { padding: 24px; border: 1px dashed #94a3b8; border-radius: 8px; color: #475569; }
</style>
