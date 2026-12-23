<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <span class="demo-ce__ratio" data-testid="demo-split-ratio-label">
        {{ t('占比', 'Ratio') }} {{ Math.round(splitRatio * 100) }} : {{ 100 - Math.round(splitRatio * 100) }}
      </span>
      <button type="button" class="demo-ce__btn" @click="splitRatio = 0.3">30:70</button>
      <button type="button" class="demo-ce__btn" @click="splitRatio = 0.7">70:30</button>
      <button type="button" class="demo-ce__btn" @click="splitRatio = 0.05">{{ t('试 0.05（钳到 0.15）', 'Try 0.05 (clamped to 0.15)') }}</button>
      <span class="demo-ce__tip">{{ t('拖中间 6px 分隔条实时调整；双击分隔条复位 0.5', 'Drag the 6px divider to resize live; double-click resets to 0.5') }}</span>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:split-ratio="splitRatio"
      split-layout="horizontal"
      split-scroll-mode="independent"
      language="js"
      min-height="280px"
      max-height="340px"
    />

    <p class="demo-ce__hint">
      {{ t(
        'splitRatio 是第一块占比（0~1 小数，默认 0.5），自动钳制在 0.15~0.85，支持 v-model:splitRatio 双向同步——上方按钮改值编辑器立即重排，拖分隔条也会实时回写。分隔条聚焦后方向键每次微调 5%，Shift+方向键步进 10%；拖拽期间锁定全局光标并禁止文本选中，抬起自动清理。',
        'splitRatio is the first pane share (0–1, default 0.5), clamped to 0.15~0.85, with two-way v-model:splitRatio sync — the buttons above re-layout the editor immediately, and dragging the divider writes back in real time. With the divider focused, arrow keys step by 5% and Shift+arrows by 10%; dragging locks the global cursor and disables text selection, cleaning up on release.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'

const splitRatio = ref(0.5)
const code = ref(Array.from({ length: 40 }, (_, i) => `const line${i + 1} = ${i + 1} // 第 ${i + 1} 行`).join('\n'))
const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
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
.demo-ce__ratio {
  font-size: 12px;
  font-weight: 600;
  color: rgb(var(--c-gray-700, 55 65 81));
}
.demo-ce__tip {
  font-size: 12px;
  color: rgb(var(--c-gray-400, 156 163 175));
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
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
