<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      disabled
      :aria-label="t('禁用标签输入', 'Disabled tag input')"
    />
    <p class="text-xs text-gray-500">
      {{ t('当前标签', 'Current tags') }}：{{ tags.join(' / ') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Disabled 节：disabled 状态下不可聚焦、编辑或删除标签，删除按钮同步禁用。', 'Official Disabled: with disabled set, the field cannot be focused, edited or have tags removed, and the remove buttons are disabled as well.') }}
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

const tags = ref<string[]>(['Vue', 'TypeScript'])
</script>
