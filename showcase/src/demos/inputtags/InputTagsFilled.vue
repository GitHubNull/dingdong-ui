<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      variant="filled"
      :placeholder="t('填充样式的标签输入', 'Filled tag input')"
      :aria-label="t('填充变体标签输入', 'Filled variant tag input')"
    />
    <p class="text-xs text-gray-500">
      {{ t('当前标签', 'Current tags') }}：{{ tags.length ? tags.join(' / ') : t('无', 'none') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Filled 节：variant="filled" 以灰底无边框呈现，比默认 outlined 更强的视觉强调，聚焦时仍显示焦点环。', 'Official Filled: variant="filled" renders a grey filled surface without a border, giving stronger emphasis than the default outlined style while keeping the focus ring.') }}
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
