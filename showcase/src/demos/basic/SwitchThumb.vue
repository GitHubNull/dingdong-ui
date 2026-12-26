<template>
  <div class="flex flex-wrap items-center gap-8">
    <GSwitch v-model="square" thumb-shape="square">
      {{ t('方形滑块', 'Square thumb') }}
    </GSwitch>
    <GSwitch
      v-model="colored"
      checked-thumb-color="#f59e0b"
      unchecked-thumb-color="#94a3b8"
    >
      {{ t('滑块分状态配色', 'Per-state thumb color') }}
    </GSwitch>
    <GSwitch
      v-model="lockIcon"
      checked-thumb-icon="fas fa-unlock"
      unchecked-thumb-icon="fas fa-lock"
    >
      {{ t('图标滑块', 'Icon thumb') }}
    </GSwitch>
    <GSwitch
      v-model="wifiIcon"
      checked-thumb-icon="fas fa-wifi"
      unchecked-thumb-icon="fas fa-wifi-off"
      checked-thumb-color="#fef3c7"
      unchecked-color="#475569"
      checked-color="#0ea5e9"
    >
      {{ t('图标滑块+配色', 'Icon thumb + colors') }}
    </GSwitch>
    <GSwitch
      v-model="verticalIcon"
      orientation="vertical"
      checked-thumb-icon="fas fa-unlock"
      unchecked-thumb-icon="fas fa-lock"
      size="large"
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

const square = ref(true)
const colored = ref(true)
const lockIcon = ref(true)
const wifiIcon = ref(false)
const verticalIcon = ref(true)
</script>
