<template>
  <div class="grid max-w-sm gap-4">
    <label class="block">
      <span class="mb-1 block text-sm text-gray-600">{{ t('数量（1–99）', 'Quantity (1–99)') }}</span>
      <GNumberInput v-model="quantity" :min="1" :max="99" />
    </label>
    <label class="block">
      <span class="mb-1 block text-sm text-gray-600">{{ t('单价（步进 0.1，两位小数）', 'Price (step 0.1, 2 decimals)') }}</span>
      <GNumberInput v-model="price" :min="0" :step="0.1" :precision="2" />
    </label>
    <label class="block">
      <span class="mb-1 block text-sm text-gray-600">{{ t('回车/失焦提交', 'Commit on enter/blur') }}</span>
      <GNumberInput v-model="committed" @change="lastCommitted = committed" />
    </label>
    <p class="text-sm text-gray-500">
      {{ t('当前值', 'Value') }}：{{ quantity }} / {{ price }} · {{ t('已提交', 'Committed') }}：{{ lastCommitted ?? '—' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GNumberInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const quantity = ref(1)
const price = ref(0)
const committed = ref<number | undefined>(10)
const lastCommitted = ref<number | undefined>(undefined)
</script>
