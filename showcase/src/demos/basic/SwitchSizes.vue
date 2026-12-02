<template>
  <div class="flex flex-wrap items-center gap-6">
    <GSwitch v-model="small" size="small">{{ t('小号', 'Small') }}</GSwitch>
    <GSwitch v-model="medium" size="medium">{{ t('中号', 'Medium') }}</GSwitch>
    <GSwitch v-model="large" size="large">{{ t('大号', 'Large') }}</GSwitch>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSwitch } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const small = ref(true)
const medium = ref(true)
const large = ref(true)
</script>
