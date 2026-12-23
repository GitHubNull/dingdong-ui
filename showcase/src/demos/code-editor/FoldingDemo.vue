<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">
        {{ t('语言', 'Language') }}
        <select v-model="foldLang" class="demo-ce__select">
          <option value="json">JSON</option>
          <option value="xml">XML</option>
          <option value="go">Go</option>
          <option value="js">JS / TS</option>
        </select>
      </label>
      <GCheckbox v-model="foldable" :label="t('启用折叠（foldable）', 'Enable folding (foldable)')" />
      <button type="button" class="demo-ce__btn" @click="editorRef?.collapseAllFolds()">{{ t('全部折叠', 'Collapse all') }}</button>
      <button type="button" class="demo-ce__btn" @click="editorRef?.expandAllFolds()">{{ t('全部展开', 'Expand all') }}</button>
    </div>

    <GCodeEditor
      ref="editorRef"
      :key="foldLang"
      v-model="samples[foldLang]"
      :language="foldLang"
      :foldable="foldable"
      min-height="260px"
      max-height="340px"
    />

    <p class="demo-ce__hint">
      {{ t(
        'foldable 默认开启，为 JSON、JS/TS、Go（含 golang 别名）与 XML 扫描可折叠区间；点击行号旁折叠箭头收缩，折叠头行尾显示 ⋯。折叠只隐藏视图行、不改写 modelValue 源文本；查找替换命中折叠区内容时自动展开定位，编辑源文本后失效的折叠状态自动清理。也可用 expose 的 collapseAllFolds / expandAllFolds 整体控制。',
        'foldable defaults to on and scans foldable ranges for JSON, JS/TS, Go (golang alias included) and XML; click the arrow beside a line number to collapse, with a ⋯ marker at the fold head. Folding only hides view lines and never rewrites the modelValue source; find/replace matches inside folded regions auto-expand to reveal, and edits clean up invalid fold states. The collapseAllFolds / expandAllFolds expose methods control everything programmatically.'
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

const foldLang = ref<'json' | 'xml' | 'go' | 'js'>('json')
const foldable = ref(true)
const editorRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const samples = ref<Record<'json' | 'xml' | 'go' | 'js', string>>({
  json: JSON.stringify({ user: { name: 'DingDong', roles: ['admin', 'tester'], profile: { age: 18 } }, list: [1, 2, 3] }, null, 2),
  xml: ['<root>', '  <user id="1">', '    <name>DingDong</name>', '    <tags><tag>a</tag><tag>b</tag></tags>', '  </user>', '</root>'].join('\n'),
  go: ['package main', '', 'func main() {', '\tif true {', '\t\tprintln("hello")', '\t}', '}', '', 'func helper() int {', '\treturn 42', '}'].join('\n'),
  js: ['export function sum(list) {', '  return list.reduce((acc, item) => {', '    return acc + item', '  }, 0)', '}', '', 'export const config = {', '  timeout: 3000', '}'].join('\n')
})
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
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
