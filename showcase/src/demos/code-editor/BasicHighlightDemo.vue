<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">
        {{ t('语言', 'Language') }}
        <select v-model="language" class="demo-ce__select">
          <option v-for="item in codeEditorLanguages" :key="item.value" :value="item.value">{{ item.label }}</option>
        </select>
      </label>
      <GCheckbox v-model="unknownLang" :label="t('未知语言（回退纯文本）', 'Unknown language (plain text fallback)')" />
      <GCheckbox v-model="emptyContent" :label="t('清空内容（查看 placeholder）', 'Clear content (see placeholder)')" />
      <GCheckbox v-model="disabled" :label="t('disabled（禁用态，整体不可编辑）', 'Disabled (entirely non-editable)')" />
    </div>

    <GCodeEditor
      :model-value="emptyContent ? '' : code"
      :language="unknownLang ? 'dockerfile' : language"
      :disabled="disabled"
      :placeholder="t('在此输入代码…', 'Type code here…')"
      min-height="240px"
      max-height="380px"
      export-file-name="highlight-demo"
      @update:model-value="code = $event"
    />

    <p class="demo-ce__hint">
      {{ t(
        '默认展示 HTTP 报文高亮；切换语言可查看 JSON/JS/CSS/HTML/Vue/Go/Python/XML 分词效果。传不识别的语言名（如此处的 dockerfile）自动回退为纯文本，不会报错。内容为空时显示 placeholder 占位文案；disabled 为禁用态（整体置灰、禁止编辑与工具栏操作，并兼容 fieldset[disabled] 祖先），readonly 见「行移动、删除与自定义快捷键」节。',
        'HTTP message highlighting is shown by default; switch languages to see JSON/JS/CSS/HTML/Vue/Go/Python/XML tokenizing. Unknown language names (like dockerfile here) fall back to plain text without errors. When empty, the placeholder text shows; disabled greys out the whole editor and blocks editing and toolbar actions (also honors a fieldset[disabled] ancestor) — see readonly in "Line move, delete & custom shortcuts".'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import { codeEditorLanguages, codeEditorSamples, type CodeEditorDemoLanguage } from '../legacy/codeEditorSamples'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const language = ref<CodeEditorDemoLanguage>('http')
const unknownLang = ref(false)
const emptyContent = ref(false)
const disabled = ref(false)
const code = ref('')

watch([language, unknownLang], ([next]) => {
  code.value = sampleOf(next)
}, { immediate: true })

function sampleOf(lang: CodeEditorDemoLanguage): string {
  switch (lang) {
    case 'json': return '{\n  "name": "dingdong-ui",\n  "version": "0.13.0",\n  "private": true\n}'
    case 'http': return codeEditorSamples.http
    default: return codeEditorSamples[lang]
  }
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
.demo-ce__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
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
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
