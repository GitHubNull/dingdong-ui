<template>
  <div class="grid max-w-md gap-4">
    <GInput v-model="keyword" prefix-icon="fas fa-search" :placeholder="t('搜索组件', 'Search components')" />
    <GInput v-model="email" type="email" suffix-icon="fas fa-lock" :placeholder="t('邮箱（后缀图标）', 'Email with suffix icon')" />
    <GInput v-model="password" type="password" :label="t('密码', 'Password')" :placeholder="t('请输入密码', 'Enter password')" />
    <GInput v-model="amount" type="number" :min="0" :max="999" :label="t('数量（0–999）', 'Quantity (0–999)')" />
    <GInput v-model="site" type="url" :placeholder="t('https://example.com', 'https://example.com')" />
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

const keyword = ref('')
const email = ref('')
const password = ref('')
const amount = ref('')
const site = ref('')
</script>
