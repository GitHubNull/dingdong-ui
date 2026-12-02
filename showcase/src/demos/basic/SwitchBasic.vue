<template>
  <div class="space-y-6">
    <div class="flex flex-col items-start gap-3">
      <GSwitch v-model="settings.wifi">{{ t('Wi-Fi', 'Wi-Fi') }}</GSwitch>
      <GSwitch v-model="settings.bluetooth">{{ t('蓝牙', 'Bluetooth') }}</GSwitch>
    </div>
    <div class="flex items-center gap-3">
      <GSwitch v-model="iconsEnabled">
        <template #default>{{ iconsEnabled ? t('已开启', 'On') : t('已关闭', 'Off') }}</template>
      </GSwitch>
      <GButton v-if="iconsEnabled" variant="secondary" size="small">
        {{ t('相关内容可见', 'Related content visible') }}
      </GButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton, GSwitch } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const settings = reactive({ wifi: true, bluetooth: false })
const iconsEnabled = ref(true)
</script>
