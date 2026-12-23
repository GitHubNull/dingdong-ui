<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">
        {{ t('打开编码', 'Open encoding') }}
        <select v-model="openEncoding" class="demo-ce__select" data-testid="demo-open-encoding">
          <option value="utf-8">UTF-8</option>
          <option value="utf-16le">UTF-16LE</option>
          <option value="gbk">GBK（{{ t('仅读取', 'read only') }}）</option>
          <option value="latin1">Latin-1</option>
        </select>
      </label>
      <label class="demo-ce__label">
        {{ t('另存编码', 'Save encoding') }}
        <select v-model="saveEncoding" class="demo-ce__select" data-testid="demo-save-encoding">
          <option value="utf-8">UTF-8</option>
          <option value="utf-8-bom">UTF-8 BOM</option>
          <option value="utf-16le">UTF-16LE</option>
          <option value="utf-16be">UTF-16BE</option>
          <option value="latin1">Latin-1</option>
        </select>
      </label>
      <button type="button" class="demo-ce__btn" data-testid="demo-open-file" @click="editorRef?.openFile()">{{ t('打开代码文件', 'Open code file') }}</button>
      <button type="button" class="demo-ce__btn" data-testid="demo-save-as" @click="editorRef?.saveAs()">{{ t('另存为', 'Save as') }}</button>
    </div>

    <GCodeEditor
      ref="editorRef"
      v-model="code"
      :open-encoding="openEncoding"
      :save-encoding="saveEncoding"
      min-height="200px"
      max-height="280px"
      @open-file="onOpenFile"
      @save-as="onSaveAs"
    />

    <ul class="demo-ce__log" data-testid="demo-io-log">
      <li v-for="(item, i) in logs" :key="i">{{ item }}</li>
      <li v-if="!logs.length" class="demo-ce__empty">{{ t('暂无事件：打开/另存文件后在此显示', 'No events yet: shown after open / save-as') }}</li>
    </ul>

    <p class="demo-ce__hint">
      {{ t(
        '工具栏「导入 / 另存」旁的编码下拉与本处选择同源；也可用 expose 的 openFile / saveAs 触发。打开时文件 BOM（UTF-8 / UTF-16LE / UTF-16BE）始终优先于所选编码；打开成功同时 emit import 与 open-file。另存按 saveEncoding 编码字节，同时 emit export 与 save-as（payload 含 bytes 字节数组）并触发浏览器下载；不支持 GBK 写出。',
        'The encoding dropdowns beside the toolbar Import/Save buttons share these values; the openFile / saveAs expose methods also trigger them. On open, a file BOM (UTF-8 / UTF-16LE / UTF-16BE) always takes precedence over the selected encoding, and success emits both import and open-file. Save-as encodes bytes per saveEncoding, emits both export and save-as (payload includes the bytes array) and triggers a browser download; GBK writing is not supported.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { CodeEditorFileEncoding, CodeEditorOpenEncoding } from '../../../../src/components/ui/types/form'

const editorRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const openEncoding = ref<CodeEditorOpenEncoding>('utf-8')
const saveEncoding = ref<CodeEditorFileEncoding>('utf-8')
const code = ref('Hello 叮咚 — 测试另存编码')
const logs = ref<string[]>([])

function onOpenFile(payload: { name: string; content: string; encoding: CodeEditorOpenEncoding }): void {
  logs.value.unshift(`open-file: ${payload.name}（${payload.encoding}，${payload.content.length} 字符）`)
}
function onSaveAs(payload: { name: string; encoding: CodeEditorFileEncoding; bytes: Uint8Array }): void {
  logs.value.unshift(`save-as: ${payload.name}（${payload.encoding}，${payload.bytes.length} 字节）`)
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
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
