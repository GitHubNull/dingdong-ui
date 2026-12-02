<template>
  <div class="flex flex-wrap items-center gap-6">
    <GCheckbox v-model="variants.default" variant="default" :label="t('默认', 'Default')" />
    <GCheckbox v-model="variants.primary" variant="primary" :label="t('主色', 'Primary')" />
    <GCheckbox v-model="variants.success" variant="success" :label="t('成功', 'Success')" />
    <GCheckbox v-model="variants.warning" variant="warning" :label="t('警告', 'Warning')" />
    <GCheckbox v-model="variants.danger" variant="danger" :label="t('危险', 'Danger')" />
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

const variants = reactive({ default: true, primary: true, success: true, warning: true, danger: true })
</script>
