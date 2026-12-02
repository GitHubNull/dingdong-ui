<template>
  <div class="flex flex-wrap items-center gap-3">
    <GButton v-for="variant in variants" :key="variant.value" :variant="variant.value">{{ variant.label }}</GButton>
  </div>
  <div class="mt-4 flex flex-wrap items-center gap-3">
    <GButton variant="toolbar">{{ t('工具条', 'Toolbar') }}</GButton>
    <GButton variant="action">{{ t('操作', 'Action') }}</GButton>
    <GButton variant="icon" icon="fas fa-cog" icon-only :title="t('设置', 'Settings')" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const variants = [
  { value: 'primary', label: 'primary' },
  { value: 'secondary', label: 'secondary' },
  { value: 'success', label: 'success' },
  { value: 'warning', label: 'warning' },
  { value: 'danger', label: 'danger' },
  { value: 'info', label: 'info' }
] as const
</script>
