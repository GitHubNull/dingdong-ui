<template>
  <div class="grid gap-5">
    <GSelect v-model="numerals" :options="systemOptions" :label="t('数字字形', 'Numerals')" />
    <GNumberPad v-model="value" :numerals="numerals" />
    <p class="text-sm text-gray-600">
      {{ t('显示', 'Display') }}：<code class="text-primary-600">{{ display || '（空）' }}</code>
      ｜ v-model：<code class="text-primary-600">{{ value || '（空）' }}</code>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GNumberPad, GSelect } from '../../../../src/components/ui/basic/index.ts'
import { convertDigits, type NumberPadNumerals } from '../../../../src/components/ui/basic/numberPadNumerals'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const numerals = ref<NumberPadNumerals>('arabic')
const value = ref('2026')

const systemOptions = computed(() => [
  { value: 'arabic', label: t('阿拉伯数字', 'Arabic') },
  { value: 'chinese', label: t('中文简体', 'Chinese') },
  { value: 'chinese-formal', label: t('中文大写', 'Chinese formal') },
  { value: 'roman', label: t('古罗马数字（零显示 N）', 'Roman (zero as N)') }
])

const display = computed(() => convertDigits(value.value, numerals.value))
</script>
