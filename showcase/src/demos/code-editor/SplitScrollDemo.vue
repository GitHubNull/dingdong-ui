<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <button
        type="button"
        class="demo-ce__btn"
        :class="{ 'demo-ce__btn--active': splitLayout === 'horizontal' }"
        @click="setLayout('horizontal')"
      >{{ t('左右分屏', 'Horizontal split') }}</button>
      <button
        type="button"
        class="demo-ce__btn"
        :class="{ 'demo-ce__btn--active': splitLayout === 'vertical' }"
        @click="setLayout('vertical')"
      >{{ t('上下分屏', 'Vertical split') }}</button>
      <button type="button" class="demo-ce__btn" @click="splitLayout = 'off'">{{ t('关闭分屏', 'Off') }}</button>
      <label class="demo-ce__label">
        {{ t('锁定图标', 'Lock icon') }}
        <select v-model="lockIcon" class="demo-ce__select">
          <option value="dd-lock">dd-lock（{{ t('默认', 'default') }}）</option>
          <option value="lock">FAS lock</option>
          <option value="unlock">FAS unlock</option>
        </select>
      </label>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:split-layout="splitLayout"
      v-model:split-scroll-mode="splitScrollMode"
      language="js"
      :split-lock-icon="lockIcon"
      :split-lock-tooltip="t('参考屏已锁定：点击切回独立滚动', 'Reference pane locked: click to switch back')"
      :split-unlock-tooltip="t('点击锁定参考屏', 'Click to lock the reference pane')"
      min-height="320px"
      max-height="380px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '分屏后同一文档渲染两个视图，任一侧输入另一侧同步。顶部条切换滚动模式：linked 双向滚动联动（滚一侧另一侧跟随）、independent 各自独立（默认）、locked 锁定参考屏（参考屏固定不滚动，另一屏作为修改屏自由滚动，点屏顶锁定按钮可换锁定侧/解除）。锁定图标与提示文案由 splitLockIcon / splitUnlockIcon / splitLockTooltip / splitUnlockTooltip 控制。',
        'Splitting renders two views of the same document — typing on either side syncs the other. The top bar switches scroll modes: linked scrolls both panes together, independent (default) scrolls each freely, and locked pins the reference pane (it stays put while the other pane scrolls freely; the lock button on each pane swaps the locked side or unlocks). Lock icons and tooltips are controlled by splitLockIcon / splitUnlockIcon / splitLockTooltip / splitUnlockTooltip.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { CodeEditorSplitLayout, CodeEditorSplitScrollMode } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const splitLayout = ref<CodeEditorSplitLayout>('horizontal')
const splitScrollMode = ref<CodeEditorSplitScrollMode>('linked')
const lockIcon = ref('dd-lock')
const code = ref(Array.from({ length: 60 }, (_, i) => `const line${i + 1} = ${i + 1} // 第 ${i + 1} 行，用于观察滚动联动与锁定`).join('\n'))

function setLayout(layout: CodeEditorSplitLayout): void {
  splitLayout.value = splitLayout.value === layout ? 'off' : layout
}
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
  gap: 8px;
}
.demo-ce__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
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
  padding: 4px 10px;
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
.demo-ce__btn--active {
  border-color: rgb(var(--c-primary-500, 59 130 246));
  background: rgb(var(--c-primary-50, 239 246 255));
  color: rgb(var(--c-primary-600, 37 99 235));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
