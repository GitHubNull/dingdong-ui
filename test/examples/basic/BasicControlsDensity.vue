<script setup lang="ts">
import { ref, useId } from 'vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import GInput from '../../../src/components/ui/basic/GInput.vue'
import GNumberInput from '../../../src/components/ui/basic/GNumberInput.vue'
import GTextarea from '../../../src/components/ui/basic/GTextarea.vue'
import GSelect from '../../../src/components/ui/basic/GSelect.vue'
import GCheckbox from '../../../src/components/ui/basic/GCheckbox.vue'
import GRadio from '../../../src/components/ui/basic/GRadio.vue'
import GSwitch from '../../../src/components/ui/basic/GSwitch.vue'
// GButtonGroup 保持深路径导入，不依赖 barrel 增加导出。
import GButtonGroup from '../../../src/components/ui/basic/GButtonGroup.vue'
import { useDensity } from '../../../src/composables/useDensity'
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
useDensity(() => containerDensity.value, 'container', 'basic-density-example')
const text = ref('普通文字，字号保持不变')
const number = ref<number | undefined>(12)
const description = ref('尝试输入、清除与切换密度。')
const selected = ref<string | number>('dev')
const checked = ref(true)
const radio = ref<string | number | boolean>('a')
const switched = ref(true)
const disabled = ref(false)
const loading = ref(false)
const clicks = ref(0)
const groupChoice = ref('列表')
const radioName = useId()
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>容器 / 继承
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>控件局部密度
        <select v-model="controlDensity" data-density-select="control">
          <option :value="undefined">未设置（继承；无继承时旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label><input v-model="disabled" type="checkbox">禁用控件</label>
      <label><input v-model="loading" type="checkbox">按钮 / 开关加载中</label>
    </div>
    <p>两个选择器均未设置时恢复旧外观。容器映射：瘦皱→超小、瘦小→小、健壮→中、丰满→大、丰硕→超大。</p>
    <div class="density-demo__grid">
      <section>
        <h4>GButton · size="md"</h4>
        <GButton data-density-target="GButton" :density="controlDensity" size="md" :disabled="disabled" :loading="loading" @click="clicks++">点击 {{ clicks }} 次</GButton>
      </section>
      <GInput v-model="text" data-density-target="GInput" :density="controlDensity" size="md" label="GInput" clearable prefix-icon="search" :disabled="disabled" />
      <section>
        <h4>GNumberInput</h4>
        <GNumberInput v-model="number" data-density-target="GNumberInput" :density="controlDensity" :min="0" :max="100" size="medium" :disabled="disabled" />
      </section>
      <GSelect v-model="selected" data-density-target="GSelect" :density="controlDensity" label="GSelect" size="medium" :options="[{ label: '开发环境', value: 'dev' }, { label: '测试环境', value: 'test' }]" :disabled="disabled" />
      <GTextarea v-model="description" data-density-target="GTextarea" :density="controlDensity" label="GTextarea" :rows="3" :maxlength="120" show-counter :disabled="disabled" />
      <section class="density-demo__checks">
        <GCheckbox v-model="checked" data-density-target="GCheckbox" :density="controlDensity" size="medium" label="GCheckbox：自动保存" :disabled="disabled" />
        <GRadio v-model="radio" data-density-target="GRadio" :density="controlDensity" :name="radioName" value="a" label="GRadio：方案 A" size="medium" :disabled="disabled" />
        <GRadio v-model="radio" :density="controlDensity" :name="radioName" value="b" label="方案 B" size="medium" :disabled="disabled" />
        <div class="density-demo__row">
          <span>GSwitch：{{ switched ? '开启' : '关闭' }}</span>
          <GSwitch v-model="switched" data-density-target="GSwitch" :density="controlDensity" size="medium" checked-color="#2563eb" unchecked-color="#64748b" :disabled="disabled" :loading="loading" aria-label="启用自动同步" />
        </div>
      </section>
    </div>
    <section>
      <h4>GButtonGroup（深路径）· 五档容器，子按钮继承</h4>
      <GButtonGroup data-density-target="GButtonGroup" :density="containerDensity" variant="segmented">
        <GButton v-for="choice in ['列表', '网格']" :key="choice" :variant="groupChoice === choice ? 'primary' : 'secondary'" @click="groupChoice = choice">{{ choice }}</GButton>
      </GButtonGroup>
      <output>当前视图：{{ groupChoice }}</output>
    </section>
    <section>
      <h4>固定 size="md"，遍历七档 density：比较同一段普通文字</h4>
      <div class="density-demo__row">
        <GButton v-for="item in controls" :key="item.value" :density="item.value" size="md" variant="secondary" @click="controlDensity = item.value">普通文字 · {{ item.label }}</GButton>
      </div>
      <h4>固定 density="md"，size 仍独立控制字号</h4>
      <div class="density-demo__row">
        <GButton v-for="size in sizes" :key="size" :size="size" density="md" @click="clicks++">普通文字 · {{ size }}</GButton>
      </div>
    </section>
    <section class="density-demo__row">
      <span>同一容器内：</span>
      <GButton size="md" variant="secondary" @click="clicks++">自动继承</GButton>
      <GButton density="xl" size="md" @click="clicks++">局部覆盖：特大 xl</GButton>
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
.density-demo__selectors, .density-demo__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.density-demo__selectors label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.density-demo__selectors select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 20px; }
.density-demo__checks { display: grid; align-content: start; gap: 12px; }
h4 { margin: 0 0 10px; font-weight: 600; }
p { margin: 0; color: #64748b; }
output { display: block; margin-top: 8px; }
</style>
