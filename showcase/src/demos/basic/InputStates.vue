<template>
  <div class="grid max-w-md gap-4">
    <GInput
      v-model="email"
      :label="t('邮箱', 'Email')"
      :error="t('邮箱格式不正确', 'Invalid email address')"
    />
    <GInput v-model="locked" :label="t('禁用', 'Disabled')" disabled />
    <GInput v-model="readonlyValue" :label="t('只读', 'Readonly')" readonly />
    <GInput
      v-model="empty"
      :label="t('必填项', 'Required')"
      :placeholder="t('此项必填', 'This field is required')"
      :error="t('不能为空', 'Cannot be empty')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const email = ref('not-an-email')
const locked = ref('不可编辑的值')
const readonlyValue = ref('只读内容')
const empty = ref('')
</script>
