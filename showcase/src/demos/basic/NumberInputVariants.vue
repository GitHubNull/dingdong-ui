<template>
  <div class="flex flex-wrap items-end gap-4">
    <div class="w-40">
      <GNumberInput v-model="bordered" variant="bordered" />
    </div>
    <div class="w-44">
      <GNumberInput v-model="filled" variant="filled" />
    </div>
    <div class="w-48">
      <GNumberInput v-model="readonlyValue" readonly />
    </div>
    <div class="w-44">
      <GNumberInput v-model="withoutControls" :controls="false" :placeholder="t('无步进按钮', 'No controls')" />
    </div>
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

const bordered = ref(3)
const filled = ref(8)
const readonlyValue = ref(42)
const withoutControls = ref<number | undefined>(undefined)
</script>
