<template>
  <div class="flex flex-wrap items-end gap-3">
    <GButton v-for="size in sizes" :key="size" :size="size">{{ size.toUpperCase() }}</GButton>
  </div>
  <div class="mt-4 flex flex-wrap items-end gap-3">
    <GButton size="sm" layout="vertical">
      <template #icon><DdPlus size="16" /></template>
      {{ t('竖排图标', 'Vertical') }}
    </GButton>
    <GButton size="lg" layout="horizontal" icon="fas fa-download">{{ t('下载', 'Download') }}</GButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DdPlus } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const
</script>
