<script setup lang="ts">
import { ref } from 'vue'
import DdIcon from '../../../src/components/ui/icon/DdIcon.vue'
import type { ControlDensity } from '../../../src/components/ui/types/density'

const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const density = ref<ControlDensity>()
const names = ['dd-proxy', 'dd-traffic', 'dd-repeater'] as const
</script>

<template>
  <div class="density-demo">
    <label>图标密度（七档，仅几何尺寸变化）
      <select v-model="density" data-density-select="control">
        <option :value="undefined">未设置（默认 24px）</option>
        <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
      </select>
    </label>
    <div class="density-demo__row">
      <span v-for="name in names" :key="name" class="density-demo__icon">
        <DdIcon data-density-target="DdIcon" :name="name" :density="density" />
        <code>{{ name }}</code>
      </span>
    </div>
    <p class="density-demo__note">显式 size 优先于 density：<DdIcon name="dd-proxy" :size="32" :density="density" />（固定 32px）</p>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 16px; min-width: 0; font-size: 14px; }
.density-demo__row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px; }
.density-demo__icon { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
.density-demo__note { margin: 0; color: #475569; }
label { display: flex; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
