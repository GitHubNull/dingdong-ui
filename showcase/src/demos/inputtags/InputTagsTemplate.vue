<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :placeholder="t('添加标签，chip 使用自定义插槽渲染', 'Add tags rendered by the custom chip slot')"
      :aria-label="t('自定义 chip 标签输入', 'Custom chip tag input')"
    >
      <template #chip="{ value, removeCallback }">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs text-indigo-800">
          <span class="font-medium">{{ value }}</span>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-full text-indigo-500 transition-colors hover:text-indigo-700"
            :aria-label="t('移除标签', 'Remove tag')"
            @click="removeCallback()"
          >
            <DdClose size="12" />
          </button>
        </span>
      </template>
    </GInputTags>
    <p class="text-xs text-gray-500">
      {{ t('当前标签', 'Current tags') }}：{{ tags.length ? tags.join(' / ') : t('无', 'none') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Template 节：chip 插槽整体替换默认标签与删除按钮，removeCallback 移除当前标签；初始 JavaScript、TypeScript。', 'Official Template: the chip slot fully replaces the default chip and remove button; removeCallback removes the current tag; starts with JavaScript and TypeScript.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdClose } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GInputTags } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const tags = ref<string[]>(['JavaScript', 'TypeScript'])
</script>
