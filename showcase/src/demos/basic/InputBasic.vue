<template>
  <div class="grid max-w-md gap-4">
    <GInput v-model="name" :label="t('名称', 'Name')" :placeholder="t('请输入名称', 'Enter a name')" clearable />
    <GInput v-model="note" :placeholder="t('无标签的占位输入框', 'Input without label')" />
    <p class="text-sm text-gray-500">{{ t('名称值', 'Name value') }}：{{ name || '—' }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const name = ref('')
const note = ref('')
</script>
