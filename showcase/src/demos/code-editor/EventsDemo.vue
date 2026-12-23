<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="readonly" :label="t('readonly（只读，焦点事件仍触发）', 'Readonly (focus events still fire)')" />
      <GCheckbox v-model="disabled" :label="t('disabled（禁用后不再触发编辑事件）', 'Disabled (editing events stop)')" />
      <button type="button" class="demo-ce__btn" @click="editorRef?.focus()">{{ t('编程聚焦（expose focus）', 'Focus programmatically (expose focus)') }}</button>
    </div>

    <GCodeEditor
      ref="editorRef"
      v-model="code"
      language="js"
      :readonly="readonly"
      :disabled="disabled"
      min-height="200px"
      max-height="300px"
      @line-change="onLineChange"
      @focus="onFocus"
      @blur="onBlur"
    />

    <div class="demo-ce__status" data-testid="demo-events-status">
      <span>{{ t('当前行', 'Line') }}：<strong data-testid="demo-active-line">{{ activeLine }}</strong></span>
      <span>{{ t('焦点', 'Focus') }}：<strong data-testid="demo-focus-state">{{ focused ? t('已聚焦', 'focused') : t('未聚焦', 'blurred') }}</strong></span>
    </div>

    <ul class="demo-ce__log" data-testid="demo-events-log">
      <li v-for="(item, i) in logs" :key="i">{{ item }}</li>
      <li v-if="!logs.length" class="demo-ce__empty">{{ t('暂无事件：在编辑器里点击、输入、移动光标试试', 'No events yet: click, type or move the caret in the editor') }}</li>
    </ul>

    <p class="demo-ce__hint">
      {{ t(
        '@line-change 回显光标活动行（1 起；输入、键盘移动、点击选择、替换等路径都会触发），@focus / @blur 透传原生 FocusEvent。v-model 内容变化即 update:modelValue。copy / error 事件的回显见「工具栏与编辑操作」与「多标签编辑」节。',
        '@line-change reports the caret line (1-based; fired on typing, keyboard moves, clicks, selection and replacement). @focus / @blur pass through the native FocusEvent, and v-model changes emit update:modelValue. The copy / error events are echoed in "Toolbar & editing actions" and "Multi-tab editing".'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const editorRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const readonly = ref(false)
const disabled = ref(false)
const activeLine = ref(1)
const focused = ref(false)
const logs = ref<string[]>([])

const code = ref(`// 点击 / 输入 / 移动光标，观察下方事件回显
export function greet(name) {
  return 'hello ' + name
}

export function farewell(name) {
  return 'bye ' + name
}`)

function push(message: string): void {
  logs.value.unshift(`${new Date().toLocaleTimeString()}  ${message}`)
  if (logs.value.length > 8) logs.value.length = 8
}
function onLineChange(line: number): void {
  activeLine.value = line
  push(`line-change: ${line}`)
}
function onFocus(): void {
  focused.value = true
  push('focus')
}
function onBlur(): void {
  focused.value = false
  push('blur')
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
.demo-ce__status {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
}
.demo-ce__status strong {
  color: rgb(var(--c-gray-800, 31 41 55));
}
.demo-ce__log {
  margin: 0;
  padding: 8px 10px 8px 26px;
  font-size: 12px;
  line-height: 1.7;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: rgb(var(--c-gray-700, 55 65 81));
  background: rgb(var(--c-gray-50, 249 250 251));
  border: 1px solid rgb(var(--c-gray-200, 229 231 235));
  border-radius: 8px;
  max-height: 110px;
  overflow: auto;
}
.demo-ce__empty {
  list-style: none;
  margin-left: -16px;
  font-family: inherit;
  color: rgb(var(--c-gray-400, 156 163 175));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
