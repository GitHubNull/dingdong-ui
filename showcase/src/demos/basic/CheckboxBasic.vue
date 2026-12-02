<template>
  <div class="space-y-6">
    <div class="space-y-3">
      <GCheckbox v-model="features.feedback" :label="t('启用反馈声音', 'Enable feedback sound')" />
      <GCheckbox v-model="features.telemetry" :label="t('匿名使用统计', 'Anonymous usage stats')" />
      <GCheckbox v-model="features.autoUpdate" :label="t('自动检查更新', 'Auto check updates')" />
    </div>
    <p class="text-sm text-gray-500">
      {{ t('已开启', 'Enabled') }}：{{ enabledLabels.join('、') || t('无', 'none') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const features = reactive({ feedback: true, telemetry: false, autoUpdate: true })

const labels = computed<Array<[boolean, string, string]>>(() => [
  [features.feedback, '启用反馈声音', 'Enable feedback sound'],
  [features.telemetry, '匿名使用统计', 'Anonymous usage stats'],
  [features.autoUpdate, '自动检查更新', 'Auto check updates']
])

const enabledLabels = computed(() =>
  labels.value.filter(([on]) => on).map(([, zh, en]) => t(zh, en))
)
</script>
