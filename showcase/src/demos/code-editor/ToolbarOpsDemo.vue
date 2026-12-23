<template>
  <div class="demo-ce">
    <GCodeEditor
      v-model="code"
      language="js"
      min-height="220px"
      max-height="320px"
      export-file-name="toolbar-demo"
      @import="onImport"
      @export="onExport"
      @copy="onCopy"
      @error="onError"
    />

    <ul class="demo-ce__log">
      <li v-for="(item, i) in logs" :key="i">{{ item }}</li>
      <li v-if="!logs.length" class="demo-ce__empty">{{ t('暂无事件：试试工具栏的导入 / 导出 / 复制全部', 'No events yet: try Import / Export / Copy all in the toolbar') }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'

const code = ref(`// 工具栏操作演示：撤销 / 重做 / 复制全部 / 粘贴 / 导入 / 导出
export function sum(list) {
  return list.reduce((acc, item) => acc + item, 0)
}`)

const logs = ref<string[]>([])

function onImport(payload: { name: string; content: string }): void {
  logs.value.unshift(`import: ${payload.name}（${payload.content.length} 字符，已整体替换编辑内容）`)
}
function onExport(payload: { name: string; content: string }): void {
  logs.value.unshift(`export: ${payload.name}（${payload.content.length} 字符，已触发浏览器下载）`)
}
function onCopy(text: string): void {
  logs.value.unshift(`copy: ${text.length} 字符已写入剪贴板`)
}
function onError(message: string): void {
  logs.value.unshift(`error: ${message}`)
}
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
.demo-ce__log {
  margin: 0;
  padding: 8px 10px 8px 26px;
  font-size: 12px;
  line-height: 1.7;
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
  color: rgb(var(--c-gray-400, 156 163 175));
}
</style>
