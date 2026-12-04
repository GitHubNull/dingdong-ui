<script setup lang="ts">
import { ref } from 'vue'
import GBadge from '../../../src/components/ui/display/GBadge.vue'
import GProgress from '../../../src/components/ui/display/GProgress.vue'
import GAvatar from '../../../src/components/ui/display/GAvatar.vue'
import GEmpty from '../../../src/components/ui/display/GEmpty.vue'
import GSkeleton from '../../../src/components/ui/display/GSkeleton.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ControlDensity } from '../../../src/components/ui/types/density'

const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const density = ref<ControlDensity>()
const loading = ref(true)
const exactStroke = ref(false)
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>功能组件密度（七档）
        <select v-model="density" data-density-select="control">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label><input v-model="loading" type="checkbox">GSkeleton loading</label>
      <label><input v-model="exactStroke" type="checkbox">GProgress strokeWidth=6（精确优先）</label>
    </div>

    <section>
      <h3>GBadge · 状态徽标（文字字号不变）</h3>
      <div class="density-demo__row">
        <GBadge data-density-target="GBadge" :density="density" variant="primary">GET</GBadge>
        <GBadge data-density-target="GBadge" :density="density" variant="success">成功</GBadge>
        <GBadge data-density-target="GBadge" :density="density" variant="danger" size="lg">失败</GBadge>
      </div>
    </section>

    <section>
      <h3>GProgress · 进度条轨道厚度</h3>
      <GProgress data-density-target="GProgress" :density="density" :percent="65" :stroke-width="exactStroke ? 6 : undefined" />
    </section>

    <section>
      <h3>GAvatar · 头像几何（显式 size 优先）</h3>
      <div class="density-demo__row">
        <GAvatar data-density-target="GAvatar" :density="density" text="张三" />
        <GAvatar data-density-target="GAvatar" :density="density" text="李四" :size="40" background-color="#dbeafe" color="#1d4ed8" />
      </div>
    </section>

    <section>
      <h3>GEmpty · 空态留白</h3>
      <GEmpty data-density-target="GEmpty" :density="density" description="暂无匹配结果">
        <template #actions><GButton size="sm">重新加载</GButton></template>
      </GEmpty>
    </section>

    <section>
      <h3>GSkeleton · 骨架间距与线条几何</h3>
      <GSkeleton data-density-target="GSkeleton" :density="density" :loading="loading" avatar :paragraph="{ rows: 2 }">
        <p>加载完成后的真实内容。</p>
      </GSkeleton>
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.density-demo__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
