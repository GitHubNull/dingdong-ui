<template>
  <div class="flex flex-wrap items-center gap-8">
    <GModeDial
      v-model="mode"
      :items="items"
      rotatable
      center-label="OK"
      @center-click="clicks += 1"
    />
    <div class="text-sm text-gray-600">
      <p>{{ t('当前模式', 'Current mode') }}：<code class="text-primary-600">{{ mode }}</code></p>
      <p class="mt-1">{{ t('中心确认次数', 'Center confirmations') }}：{{ clicks }}</p>
      <p class="mt-1">
        {{ t('拖拽盘面、滚轮或 ← → 键旋转，目标项对准顶部指示标后松开即选中；B 扇区被禁用会被跳过。', 'Drag the disc, use the wheel or arrow keys; release to select the sector under the top marker. Disabled sectors are skipped.') }}
      </p>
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
const clicks = ref(0)
</script>
