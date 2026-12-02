<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :placeholder="t('输入标签后按 Enter 添加', 'Type a tag and press Enter')"
      :aria-label="t('基础标签输入', 'Basic tag input')"
    />
    <p class="text-xs text-gray-500">
      {{ t('当前标签', 'Current tags') }}：{{ tags.length ? tags.join(' / ') : t('（空）', '(empty)') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Basic 节：Enter 创建标签，输入为空时按 Backspace 删除最后一个标签，初始值为 Vue。', 'Official Basic: Enter adds a tag and Backspace removes the last one when the input is empty; starts with Vue.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GInputTags } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const tags = ref<string[]>(['Vue'])
</script>
