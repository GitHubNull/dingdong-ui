<template>
  <div class="flex flex-wrap items-start gap-10">
    <GSwitch v-model="v1" orientation="vertical" active-text="开" inactive-text="关" />
    <GSwitch
      v-model="v2"
      orientation="vertical"
      active-icon="fas fa-check-circle"
      inactive-icon="fas fa-times"
      size="large"
    />
    <GSwitch
      v-model="v3"
      orientation="vertical"
      active-text="ON"
      inactive-text="OFF"
      size="small"
    >
      {{ t('竖排带标签', 'Vertical with label') }}
    </GSwitch>
    <GSwitch
      v-model="v4"
      orientation="vertical"
      density="xl"
      active-text="开"
      inactive-text="关"
    >
      {{ t('竖排紧凑度 xl', 'Vertical density xl') }}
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

const v1 = ref(true)
const v2 = ref(false)
const v3 = ref(true)
const v4 = ref(false)
</script>
