<template>
  <div class="space-y-6">
    <fieldset class="space-y-3">
      <legend class="mb-2 text-sm text-gray-600">{{ t('主题（纵向）', 'Theme (vertical)') }}</legend>
      <GRadio
        v-for="theme in themes"
        :key="theme.value"
        v-model="selectedTheme"
        :value="theme.value"
        :label="theme.label"
        name="theme-demo"
      />
    </fieldset>
    <fieldset>
      <legend class="mb-2 text-sm text-gray-600">{{ t('主题（横向）', 'Theme (horizontal)') }}</legend>
      <div class="flex flex-wrap gap-5">
        <GRadio
          v-for="theme in themes"
          :key="`h-${theme.value}`"
          v-model="selectedTheme"
          :value="theme.value"
          :label="theme.label"
          name="theme-demo-h"
        />
      </div>
    </fieldset>
    <p class="text-sm text-gray-500">{{ t('已选主题', 'Selected theme') }}：{{ selectedTheme }}</p>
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

const themes = computed(() => [
  { value: 'light', label: t('浅色', 'Light') },
  { value: 'dark', label: t('深色', 'Dark') },
  { value: 'system', label: t('跟随系统', 'System') }
])

const selectedTheme = ref('light')
</script>
