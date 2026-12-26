<template>
  <div class="flex flex-wrap items-center gap-8">
    <GModeDial v-model="mode" :items="items" />
    <div class="text-sm text-gray-600">
      <p>{{ t('当前模式', 'Current mode') }}：<code class="text-primary-600">{{ mode }}</code></p>
      <p class="mt-1">{{ t('直接点击扇区选择；中心按钮可响应 center-click。', 'Click a sector to select; the center button emits center-click.') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GModeDial } from '../../../../src/components/ui/feedback/index.ts'
import type { ModeDialItem } from '../../../../src/components/ui/types'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const items: ModeDialItem[] = [
  { key: 'auto', label: 'AUTO' },
  { key: 'p', label: 'P' },
  { key: 'tv', label: 'TV' },
  { key: 'av', label: 'AV' },
  { key: 'm', label: 'M' },
  { key: 'b', label: 'B', disabled: true }
]

const mode = ref('auto')
</script>
