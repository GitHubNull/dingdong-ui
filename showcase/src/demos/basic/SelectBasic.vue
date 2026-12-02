<template>
  <div class="grid max-w-xs gap-5">
    <div>
      <p class="mb-1 text-sm text-gray-600">{{ t('请选择语言', 'Choose a language') }}</p>
      <GSelect v-model="language" :options="languages" :aria-label="t('语言', 'Language')" />
    </div>
    <div>
      <p class="mb-1 text-sm text-gray-600">{{ t('带标签与占位符', 'With label and placeholder') }}</p>
      <GSelect
        v-model="framework"
        :label="t('框架', 'Framework')"
        :placeholder="t('请选择', 'Select one')"
        :options="frameworks"
      />
    </div>
    <p class="text-sm text-gray-500">{{ t('已选', 'Selected') }}：{{ language }} / {{ framework || '—' }}</p>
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

const languages = [
  { label: 'TypeScript', value: 'ts' },
  { label: 'Rust', value: 'rust' },
  { label: 'Vue', value: 'vue' }
]

const frameworks = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' }
]

const language = ref('ts')
const framework = ref('')
</script>
