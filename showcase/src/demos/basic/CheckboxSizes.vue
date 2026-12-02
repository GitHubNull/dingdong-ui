<template>
  <div class="flex flex-wrap items-center gap-6">
    <GCheckbox v-model="small" size="small" :label="t('小号', 'Small')" />
    <GCheckbox v-model="medium" size="medium" :label="t('中号', 'Medium')" />
    <GCheckbox v-model="large" size="large" :label="t('大号', 'Large')" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const small = ref(true)
const medium = ref(true)
const large = ref(true)
</script>
