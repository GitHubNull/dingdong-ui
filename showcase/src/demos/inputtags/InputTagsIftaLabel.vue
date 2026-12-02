<template>
  <div class="space-y-2">
    <GFormItem class="max-w-xl">
      <div class="it-ifta">
        <label class="it-ifta__label" for="it-ifta-tags">{{ t('技术栈', 'Technologies') }}</label>
        <GInputTags
          v-model="tags"
          input-id="it-ifta-tags"
          fluid
          :placeholder="t('添加标签…', 'Add tags...')"
          :aria-label="t('in-field 标签技术栈输入', 'In-field label technologies input')"
        />
      </div>
    </GFormItem>
    <p class="text-xs text-gray-500">
      {{ t('标签固定显示在输入框内部左上角，聚焦时转为蓝色，标签内容从标签下方开始排列。', 'The label stays inside the field at the top-left, turns blue on focus, and tags flow below it.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('官方 Ifta Label 的等价适配：本库无 GIftaLabel，改用 GFormItem 布局 + demo 内 scoped in-field 标签样式，标签常驻输入框内部。', 'Official Ifta Label equivalent: the library has no GIftaLabel, so this demo combines GFormItem layout with scoped in-field label styles that always sit inside the field.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GFormItem, GInputTags } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const tags = ref<string[]>([])
</script>

<style scoped>
.it-ifta {
  position: relative;
}

.it-ifta :deep(.g-inputtags) {
  padding-top: 1.5rem;
}

.it-ifta__label {
  position: absolute;
  top: 0.375rem;
  left: 0.75rem;
  z-index: 1;
  color: #6b7280;
  font-size: 0.75rem;
  line-height: 1rem;
  pointer-events: none;
  transition: color 0.15s ease;
}

.it-ifta:focus-within .it-ifta__label {
  color: #2563eb;
}
</style>
