<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">
        {{ t('字体', 'Font') }}
        <select v-model="fontFamily" class="demo-ce__select">
          <option v-for="item in fontPresets" :key="item.value" :value="item.value">{{ item.label }}</option>
          <option value="'Courier New', monospace">Courier New（{{ t('自定义', 'custom') }}）</option>
        </select>
      </label>
      <label class="demo-ce__label">
        {{ t('字号', 'Font size') }}
        <input v-model.number="fontSize" type="number" :min="minFontSize" :max="maxFontSize" class="demo-ce__input" />
      </label>
      <label class="demo-ce__label">
        {{ t('行高', 'Line height') }}
        <input v-model.number="lineHeight" type="number" min="8" max="120" class="demo-ce__input" />
      </label>
      <label class="demo-ce__label">
        Tab
        <input v-model.number="tabSize" type="number" min="1" max="12" class="demo-ce__input demo-ce__input--sm" />
      </label>
      <label class="demo-ce__label">
        {{ t('标尺列', 'Ruler') }}
        <input v-model.number="rulerColumn" type="number" min="0" max="200" class="demo-ce__input demo-ce__input--sm" />
      </label>
      <label class="demo-ce__label">
        {{ t('密度', 'Density') }}
        <select v-model="density" class="demo-ce__select">
          <option v-for="item in densityOptions" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
    </div>

    <div class="demo-ce__bar">
      <span class="demo-ce__label">{{ t('越界夹紧测试', 'Out-of-range clamp test') }}：</span>
      <button type="button" class="demo-ce__btn" data-testid="demo-clamp-line-height" @click="lineHeight = 3">{{ t('行高设为 3', 'Set line height 3') }}</button>
      <button type="button" class="demo-ce__btn" data-testid="demo-clamp-tab" @click="tabSize = 99">{{ t('Tab 设为 99', 'Set tab size 99') }}</button>
      <button type="button" class="demo-ce__btn" data-testid="demo-clamp-font-size" @click="fontSize = 60">{{ t('字号设为 60', 'Set font size 60') }}</button>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:font-size="fontSize"
      v-model:line-height="lineHeight"
      v-model:font-family="fontFamily"
      v-model:tab-size="tabSize"
      v-model:ruler-column="rulerColumn"
      :density="density"
      language="js"
      :min-font-size="minFontSize"
      :max-font-size="maxFontSize"
      min-height="200px"
      max-height="300px"
    />

    <p class="demo-ce__hint">
      {{ t(
        `当前字号 ${fontSize}px / 行高 ${lineHeight}px（缩放时行高按比例同步），钳制在 ${minFontSize}~${maxFontSize}px。也可在编辑器内 Ctrl+滚轮 或 Mod+Shift++/- 缩放，双向绑定的值会实时同步到上方输入框。越界输入自动夹紧：行高 8~120、Tab 宽度 1~12、字号 min-font-size~max-font-size，外部直写与工具栏调整同一口径——点上方按钮把 3 / 99 / 60 灌进去，编辑器按 8 / 12 / 32 渲染（外部绑定值不回写，输入框保留原值）。density 密度七档（xxs~xxl）控制工具栏与编辑区内边距。`,
        `Font ${fontSize}px / line height ${lineHeight}px (line height scales with font size), clamped to ${minFontSize}~${maxFontSize}px. Ctrl+wheel or Mod+Shift++/- inside the editor also zooms, and the two-way bound values update the inputs above in real time. Out-of-range values are clamped: line height 8~120, tab size 1~12, font size min-font-size~max-font-size — the same clamp applies to external writes and toolbar adjustments. Click the buttons above to push 3 / 99 / 60 in: the editor renders with the clamped 8 / 12 / 32 (external bindings are not rewritten, so the inputs keep the raw values). The density prop (xxs~xxl, seven levels) controls toolbar and editor padding.`
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { ControlDensity } from '../../../../src/components/ui/types/density'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const fontPresets = [
  { label: 'JetBrains Mono', value: "'JetBrains Mono', Monaco, Consolas, monospace" },
  { label: 'Monaco', value: 'Monaco, Consolas, monospace' },
  { label: 'Consolas', value: 'Consolas, Monaco, monospace' },
  { label: 'Fira Code', value: "'Fira Code', Consolas, monospace" },
  { label: 'System Mono', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' }
]

const code = ref(`function renderList(items) {
\treturn items.map((item) => item.name).filter(Boolean)
}

const column80 = '0123456789'.repeat(8) // 标尺竖线可参考本行长度`)
const fontSize = ref(14)
const lineHeight = ref(20)
const tabSize = ref(2)
const rulerColumn = ref(80)
const fontFamily = ref(fontPresets[0].value)
const minFontSize = 10
const maxFontSize = 32
const densityOptions: ControlDensity[] = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl']
const density = ref<ControlDensity>('md')
</script>

<style scoped>
.demo-ce {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-ce__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.demo-ce__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
}
.demo-ce__select,
.demo-ce__input {
  padding: 3px 6px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-800, 31 41 55));
}
.demo-ce__input {
  width: 64px;
}
.demo-ce__input--sm {
  width: 48px;
}
.demo-ce__select {
  padding: 3px 6px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-800, 31 41 55));
}
.demo-ce__btn {
  padding: 3px 10px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-700, 55 65 81));
  cursor: pointer;
}
.demo-ce__btn:hover {
  background: rgb(var(--c-gray-50, 249 250 251));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
