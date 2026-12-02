<template>
  <div class="grid max-w-xl gap-4">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
      <GCheckbox v-model="dark" :label="t('深色主题', 'Dark theme')" />
      <GCheckbox v-model="lineNumbers" :label="t('显示行号', 'Line numbers')" />
      <GCheckbox v-model="readonly" :label="t('只读', 'Readonly')" />
    </div>

    <GCodeEditor
      v-model="code"
      :theme="dark ? 'dark' : 'light'"
      :show-line-numbers="lineNumbers"
      :readonly="readonly"
      :tab-size="2"
      min-height="140px"
      max-height="260px"
      :placeholder="t('在此输入代码', 'Type code here')"
      @focus="focused = true"
      @blur="focused = false"
    />

    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>
        {{ t('行数', 'Lines') }}：{{ lineCount }} · {{ t('字符数', 'Characters') }}：{{ code.length }} ·
        {{ t('Tab 插入 2 个空格', 'Tab inserts 2 spaces') }}
      </span>
      <button
        type="button"
        class="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
        @click="resetCode"
      >
        {{ t('恢复示例', 'Restore sample') }}
      </button>
    </div>

    <p class="text-xs" :class="focused ? 'text-primary-600' : 'text-gray-400'">
      {{ focused ? t('编辑器已聚焦', 'Editor is focused') : t('编辑器未聚焦', 'Editor is not focused') }}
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

const sample = `{
  "proxy": {
    "host": "127.0.0.1",
    "port": 8080,
    "https": true
  },
  "rules": ["*.example.com", "*.local.dev"]
}`

const code = ref(sample)
const dark = ref(false)
const lineNumbers = ref(true)
const readonly = ref(false)
const focused = ref(false)

const lineCount = computed(() => Math.max(1, code.value.split('\n').length))

function resetCode(): void {
  code.value = sample
}
</script>
