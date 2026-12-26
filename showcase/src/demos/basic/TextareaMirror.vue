<template>
  <div class="grid gap-5">
    <GTextarea
      v-model="numbered"
      :label="t('行号', 'Line numbers')"
      :placeholder="t('输入多行文本…', 'Type multiple lines…')"
      :rows="4"
      show-line-numbers
    />
    <GTextarea
      v-model="invisible"
      :label="t('不可打印字符', 'Invisible characters')"
      :placeholder="t('空格、Tab、换行将以记号显形', 'Spaces, tabs and line breaks shown as markers')"
      :rows="4"
      show-invisible
    />
    <GTextarea
      v-model="both"
      :label="t('行号 + 不可打印字符 + 软换行', 'Line numbers + invisible + soft wrap')"
      :rows="4"
      show-line-numbers
      show-invisible
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTextarea } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const numbered = ref('第一行\n第二行\n第三行')
const invisible = ref('a b\tc\na\u00a0b')
const both = ref(
  '这是一行很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长的文本，用于验证软换行时行号锚定在逻辑首行，并且空格与换行记号仍然逐行对齐显示。\n\t带 Tab 的行\n结尾有空格   '
)
</script>
