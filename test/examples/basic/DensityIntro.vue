<script setup lang="ts">
import { ref } from 'vue'
import GCard from '../../../src/components/ui/display/GCard.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import GInput from '../../../src/components/ui/basic/GInput.vue'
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
const buttonDensity = ref<ControlDensity>()
const text = ref('容器自动继承，控件可局部覆盖')
</script>

<template>
  <div class="density-intro">
    <div class="density-intro__selectors">
      <label>容器密度
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>按钮覆盖
        <select v-model="buttonDensity" data-density-select="control">
          <option :value="undefined">继承容器</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
    </div>
    <GCard data-density-target="GCard" :density="containerDensity" title="嵌套继承示例">
      <div class="density-intro__body">
        <GInput v-model="text" data-density-target="GInput" placeholder="继承容器密度" />
        <GButton data-density-target="GButton" :density="buttonDensity">局部覆盖按钮</GButton>
      </div>
    </GCard>
    <p class="density-intro__note">普通文字字号不随 density 改变；未设置且无祖先密度时保持旧外观。</p>
  </div>
</template>

<style scoped>
.density-intro { display: grid; gap: 16px; min-width: 0; font-size: 14px; }
.density-intro__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.density-intro__body { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.density-intro__note { margin: 0; color: #475569; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
