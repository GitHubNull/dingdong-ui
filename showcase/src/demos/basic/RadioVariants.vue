<template>
  <div class="flex flex-wrap items-center gap-6">
    <GRadio v-model="selected.default" value="default" variant="default" :label="t('默认', 'Default')" name="variant-default" />
    <GRadio v-model="selected.primary" value="primary" variant="primary" :label="t('主色', 'Primary')" name="variant-primary" />
    <GRadio v-model="selected.success" value="success" variant="success" :label="t('成功', 'Success')" name="variant-success" />
    <GRadio v-model="selected.warning" value="warning" variant="warning" :label="t('警告', 'Warning')" name="variant-warning" />
    <GRadio v-model="selected.danger" value="danger" variant="danger" :label="t('危险', 'Danger')" name="variant-danger" />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GRadio } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

// 五个独立分组各自选中，便于同屏对比五种语义色
const selected = reactive({
  default: 'default',
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  danger: 'danger'
})
</script>
