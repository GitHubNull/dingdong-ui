<template>
  <div class="demo-ce">
    <div class="demo-ce__groups">
      <div class="demo-ce__group">
        <span class="demo-ce__group-title">{{ t('文档', 'Document') }}</span>
        <button type="button" class="demo-ce__btn" @click="editorRef?.focus()">focus()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.undo()">undo()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.redo()">redo()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.openSearch()">openSearch()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.collapseAllFolds()">collapseAllFolds()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.expandAllFolds()">expandAllFolds()</button>
      </div>
      <div class="demo-ce__group">
        <span class="demo-ce__group-title">{{ t('分屏', 'Split') }}</span>
        <button type="button" class="demo-ce__btn" @click="editorRef?.setSplitLayout('horizontal')">setSplitLayout('horizontal')</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.setSplitLayout('off')">setSplitLayout('off')</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.setSplitScrollMode('locked')">setSplitScrollMode('locked')</button>
      </div>
      <div class="demo-ce__group">
        <span class="demo-ce__group-title">{{ t('文件', 'Files') }}</span>
        <button type="button" class="demo-ce__btn" @click="editorRef?.openFile()">openFile()</button>
        <button type="button" class="demo-ce__btn" @click="editorRef?.saveAs()">saveAs()</button>
      </div>
    </div>

    <GCodeEditor
      ref="editorRef"
      v-model="code"
      language="json"
      min-height="220px"
      :max-height="fill ? 'none' : '320px'"
      :fill="fill"
      :auto-resize="autoResize"
      export-file-name="programmatic-demo"
    />

    <div class="demo-ce__bar">
      <GCheckbox v-model="autoResize" :label="t('autoResize（随内容伸缩）', 'autoResize (grow with content)')" />
      <GCheckbox v-model="fill" :label="t('fill（撑满容器高度，不写内联高度）', 'fill (fill container, no inline height)')" />
    </div>

    <p class="demo-ce__hint">
      {{ t(
        'expose 共 14 个：focus()、undo()、redo()、openSearch()、addTab(init?)、closeTab(id)、switchTab(id)、openFile()、saveAs(encoding?)、expandAllFolds()、collapseAllFolds()、setSplitLayout(layout)、setSplitScrollMode(mode)。其中 addTab / closeTab / switchTab 三个标签操作在「多标签编辑」节独立演示，openFile / saveAs 在「文件打开与另存编码」节演示带编码参数的用法。布局三件套：autoResize 随内容在 minHeight/maxHeight 间伸缩（默认开，fill 时不写内联高度）、fill 撑满父容器、minHeight 默认 120px。',
        '14 exposes: focus(), undo(), redo(), openSearch(), addTab(init?), closeTab(id), switchTab(id), openFile(), saveAs(encoding?), expandAllFolds(), collapseAllFolds(), setSplitLayout(layout), setSplitScrollMode(mode). The tab trio addTab / closeTab / switchTab is demoed in "Multi-tab editing", and openFile / saveAs with encoding arguments appears in "Open file & save-as encodings". Layout trio: autoResize grows content between minHeight/maxHeight (on by default; no inline height when fill), fill stretches to the parent container, minHeight defaults to 120px.'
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
const autoResize = ref(true)
const fill = ref(false)
const code = ref(JSON.stringify({ name: 'dingdong-ui', expose: 'programmatic control', tabs: false }, null, 2))
</script>

<style scoped>
.demo-ce {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-ce__groups {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.demo-ce__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.demo-ce__group-title {
  width: 44px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: rgb(var(--c-gray-500, 107 114 128));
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
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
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
