<template>
  <div class="flex flex-wrap items-center gap-3">
    <GButton loading>{{ t('加载中', 'Loading') }}</GButton>
    <GButton variant="secondary" loading>{{ t('加载中', 'Loading') }}</GButton>
    <GButton variant="success" loading>{{ t('加载中', 'Loading') }}</GButton>
  </div>
  <div class="mt-4 flex flex-wrap items-center gap-3">
    <GButton disabled>{{ t('禁用', 'Disabled') }}</GButton>
    <GButton variant="danger" disabled>{{ t('禁用危险', 'Disabled danger') }}</GButton>
    <GButton variant="secondary" loading disabled>{{ t('加载 + 禁用', 'Loading + disabled') }}</GButton>
  </div>
  <div class="mt-6 space-y-2">
    <GButton @click="clicks++">{{ t('点击计数', 'Click counter') }}</GButton>
    <p class="text-sm text-gray-500">{{ t('点击次数', 'Clicks') }}：{{ clicks }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const clicks = ref(0)
</script>
