<template>
  <div class="grid max-w-xs gap-5">
    <GSelect
      v-model="broken"
      :options="options"
      :label="t('错误状态', 'Error state')"
      :error="t('请选择一个选项', 'Please choose an option')"
    />
    <GSelect v-model="locked" :options="options" :label="t('禁用', 'Disabled')" disabled />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSelect } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const options = [
  { label: 'TypeScript', value: 'ts' },
  { label: 'Rust', value: 'rust' }
]

const broken = ref('')
const locked = ref('rust')
</script>
