<template>
  <div class="grid max-w-xl gap-5">
    <GTextarea
      v-model="comment"
      :label="t('评论', 'Comment')"
      :placeholder="t('说点什么…', 'Say something…')"
      :rows="3"
      :maxlength="120"
      show-counter
    />
    <GTextarea
      v-model="bio"
      :label="t('简介', 'Bio')"
      :placeholder="t('无字数限制', 'No length limit')"
      :rows="2"
    />
    <p class="text-sm text-gray-500">{{ t('评论字数', 'Comment length') }}：{{ comment.length }}</p>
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

const comment = ref('')
const bio = ref('')
</script>
