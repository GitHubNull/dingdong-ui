<template>
  <div class="space-y-4">
    <GRadio v-model="disabledValue" value="locked" :label="t('选中且禁用', 'Selected and disabled')" disabled />
    <GRadio v-model="disabledValue" value="open" :label="t('未选中且禁用', 'Unselected and disabled')" disabled />
    <GRadio
      v-model="invalid"
      value="yes"
      :label="t('必选项', 'Required')"
      :error="t('请选择一个选项', 'Please select an option')"
      name="invalid-demo"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GRadio } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const disabledValue = ref('locked')
const invalid = ref('')
</script>
