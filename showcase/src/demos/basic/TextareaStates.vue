<template>
  <div class="grid max-w-xl gap-5">
    <GTextarea v-model="locked" :label="t('只读', 'Readonly')" readonly :rows="2" />
    <GTextarea v-model="disabledValue" :label="t('禁用', 'Disabled')" disabled :rows="2" />
    <GTextarea v-model="fixed" :label="t('禁止缩放', 'No resize')" resize="none" :rows="2" />
    <GTextarea v-model="horizontal" :label="t('水平缩放', 'Horizontal resize')" resize="horizontal" :rows="2" />
    <GTextarea
      v-model="invalid"
      :label="t('校验失败', 'Invalid')"
      :error="t('内容不能为空', 'Content cannot be empty')"
      :rows="2"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTextarea } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const locked = ref('只读的内容不会被修改。')
const disabledValue = ref('禁用状态')
const fixed = ref('')
const horizontal = ref('')
const invalid = ref('')
</script>
