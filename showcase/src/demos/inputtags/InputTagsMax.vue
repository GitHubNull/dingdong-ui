<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :max="5"
      :placeholder="t('最多添加 5 个标签', 'Up to 5 tags')"
      :aria-label="t('限量标签输入', 'Limited tag input')"
    />
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <span class="text-gray-500">{{ t('数量', 'Count') }}：{{ tags.length }} / 5</span>
      <span v-if="isFull" class="text-amber-600">{{ t('已达上限，新标签会被静默拒绝', 'Limit reached; new tags are silently rejected') }}</span>
      <button
        type="button"
        class="rounded-md border border-gray-300 px-3 py-1 text-gray-700 transition-colors hover:bg-gray-50"
        @click="reset"
      >
        {{ t('重置为 2 个标签', 'Reset to 2 tags') }}
      </button>
    </div>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Max 节：max=5 限制标签数量，初始 Vue、React；达到上限后继续输入不会新增。', 'Official Max: max=5 caps the tag count; starts with Vue and React, and extra input is ignored once full.') }}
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

const tags = ref<string[]>(['Vue', 'React'])
const isFull = computed(() => tags.value.length >= 5)

function reset(): void {
  tags.value = ['Vue', 'React']
}
</script>
