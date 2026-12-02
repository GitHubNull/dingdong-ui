<template>
  <div class="flex flex-wrap items-center gap-6">
    <GRadio v-model="size" value="small" size="small" :label="t('小号', 'Small')" name="size-demo" />
    <GRadio v-model="size" value="medium" size="medium" :label="t('中号', 'Medium')" name="size-demo" />
    <GRadio v-model="size" value="large" size="large" :label="t('大号', 'Large')" name="size-demo" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GRadio } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const size = ref('medium')
</script>
