<template>
  <div class="flex flex-col items-start gap-3">
    <GSwitch v-model="loading" loading>{{ t('加载中', 'Loading') }}</GSwitch>
    <GSwitch v-model="disabledOn" disabled>{{ t('开启且禁用', 'On and disabled') }}</GSwitch>
    <GSwitch v-model="disabledOff" disabled>{{ t('关闭且禁用', 'Off and disabled') }}</GSwitch>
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

const loading = ref(false)
const disabledOn = ref(true)
const disabledOff = ref(false)
</script>
