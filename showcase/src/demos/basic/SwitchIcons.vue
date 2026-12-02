<template>
  <div class="flex flex-wrap items-center gap-6">
    <GSwitch v-model="checked" checked-icon="fas fa-check-circle" unchecked-icon="fas fa-times">
      {{ t('勾选图标', 'Check / cross icon') }}
    </GSwitch>
    <GSwitch v-model="plain" unchecked-icon="fas fa-lock">
      {{ t('仅未选中图标', 'Unchecked icon only') }}
    </GSwitch>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSwitch } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const checked = ref(true)
const plain = ref(false)
</script>
