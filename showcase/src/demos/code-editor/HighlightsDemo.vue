<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="dark" :label="t('深色主题（观察高亮自动换色）', 'Dark theme (watch highlight recolor)')" />
      <button type="button" class="demo-ce__btn" @click="applySample">{{ t('重新施加示例高亮', 'Re-apply sample highlights') }}</button>
      <button type="button" class="demo-ce__btn" @click="highlights = []">{{ t('清空', 'Clear') }}</button>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:highlights="highlights"
      language="js"
      :theme="dark ? 'dark' : 'light'"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '高亮按文本范围（start/end 字符偏移）渲染背景色块，支持跨行、软换行与不可打印字符，与语法着色、搜索匹配叠加。选中文字后右键「背景高亮」选 6 种预设色之一可追加（重叠区域覆盖），「取消高亮」移除与选区相交的块。编辑文本时范围按公共前后缀自动平移/收缩，不会错位；深色主题自动换用更适暗底的半透明色。',
        'Highlights render background blocks by text range (start/end character offsets), supporting multi-line spans, soft wrap and invisible characters, stacking with syntax colors and search matches. Select text and pick one of the 6 preset colors from context menu "Highlight selection" to add (overlaps overwrite); "Remove highlight" clears blocks intersecting the selection. Ranges shift/shrink automatically by common prefix/suffix as you edit, staying aligned; the dark theme swaps in translucent colors suited to dark backgrounds.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import type { CodeEditorHighlightRange } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const code = ref(`// 黄色：本行整行注释
const DEFAULTS = { timeout: 5000, retries: 3 }

export async function request(url, options = {}) {
  const config = { ...DEFAULTS, ...options }
  return createClient(url, config)
}

const endpoint = 'https://api.example.com/v1/projects'
const fallback = 'https://backup.example.com'`)
const dark = ref(false)
const highlights = ref<CodeEditorHighlightRange[]>([])

function offsetOf(lineIndex: number, col: number): number {
  const lines = code.value.split('\n')
  let offset = 0
  for (let i = 0; i < lineIndex; i++) offset += lines[i].length + 1
  return offset + col
}

function applySample(): void {
  highlights.value = [
    // 第 1 行整行注释：黄
    { start: offsetOf(0, 0), end: offsetOf(0, code.value.split('\n')[0].length), color: 'var(--gce-hl-yellow)' },
    // DEFAULTS 对象：绿
    { start: offsetOf(1, 16), end: offsetOf(1, 42), color: 'var(--gce-hl-green)' },
    // endpoint 行：蓝
    { start: offsetOf(8, 0), end: offsetOf(8, 60), color: 'var(--gce-hl-blue)' },
    // fallback 行：粉
    { start: offsetOf(9, 0), end: offsetOf(9, 55), color: 'var(--gce-hl-pink)' }
  ]
}
applySample()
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
  gap: 12px;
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
