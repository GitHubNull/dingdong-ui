<template>
  <div class="flex flex-wrap items-center gap-8">
    <GSwitch
      v-model="track"
      checked-color="#16a34a"
      unchecked-color="#dc2626"
    >
      {{ t('轨道分状态配色', 'Per-state track color') }}
    </GSwitch>
    <GSwitch
      v-model="sides"
      active-text="开"
      inactive-text="关"
      active-color="#16a34a"
      inactive-color="#dc2626"
    />
    <GSwitch
      v-model="sideIcons"
      active-icon="fas fa-check-circle"
      inactive-icon="fas fa-times-circle"
      active-color="#16a34a"
      inactive-color="#94a3b8"
      checked-color="#16a34a"
    />
    <GSwitch
      v-model="full"
      active-text="ON"
      inactive-text="OFF"
      active-color="#0ea5e9"
      inactive-color="#f97316"
      checked-color="#0ea5e9"
      unchecked-color="#f97316"
      checked-thumb-color="#e0f2fe"
      unchecked-thumb-color="#ffedd5"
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

const track = ref(true)
const sides = ref(true)
const sideIcons = ref(false)
const full = ref(true)
</script>
