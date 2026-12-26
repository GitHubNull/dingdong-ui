<template>
  <div class="flex flex-wrap items-center gap-8">
    <GSwitch v-model="text1" active-text="开" inactive-text="关" />
    <GSwitch v-model="text2" active-text="ON" inactive-text="OFF" size="small" />
    <GSwitch
      v-model="icon1"
      active-icon="fas fa-check-circle"
      inactive-icon="fas fa-times"
    />
    <GSwitch
      v-model="mixed"
      :active-text="t('自动', 'Auto')"
      inactive-icon="fas fa-lock"
    />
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

const text1 = ref(true)
const text2 = ref(false)
const icon1 = ref(true)
const mixed = ref(false)
</script>
