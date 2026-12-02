<template>
  <div class="space-y-4">
    <GCheckbox v-model="checkedDisabled" :label="t('选中且禁用', 'Checked and disabled')" disabled />
    <GCheckbox v-model="uncheckedDisabled" :label="t('未选中且禁用', 'Unchecked and disabled')" disabled />
    <GCheckbox
      v-model="invalid"
      :label="t('必选项', 'Required')"
      :error="t('该选项为必选', 'This option is required')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const checkedDisabled = ref(true)
const uncheckedDisabled = ref(false)
const invalid = ref(false)
</script>
