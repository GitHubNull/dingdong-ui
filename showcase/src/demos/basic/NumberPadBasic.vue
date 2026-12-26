<template>
  <div class="flex flex-wrap items-start gap-8">
    <GNumberPad v-model="code" :maxlength="6" />
    <div class="text-sm text-gray-600">
      <p>{{ t('输入值（恒为阿拉伯数字）', 'Value (always Arabic digits)') }}：<code class="text-primary-600">{{ code || t('（空）', '(empty)') }}</code></p>
      <p class="mt-1">{{ t('键区支持实体键盘：0-9 输入、Backspace 退格、Delete/Escape 清空。', 'Physical keyboard works: 0-9 to type, Backspace to erase, Delete/Escape to clear.') }}</p>
      <p class="mt-1">{{ t('maxlength=6 时限长输入。', 'maxlength limits input length (6 here).') }}</p>
    </div>
    <GNumberPad v-model="amount" decimal />
    <div class="text-sm text-gray-600">
      <p>{{ t('decimal：支持小数点，布局变为 0-·-退格，C 独占整行。', 'decimal: enables a dot key; the layout becomes 0-dot-backspace with C on a full red row.') }}</p>
      <p class="mt-1">{{ t('输入值：', 'Value:') }}<code class="text-primary-600">{{ amount || t('（空）', '(empty)') }}</code></p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GNumberPad } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const code = ref('')
const amount = ref('')
</script>
