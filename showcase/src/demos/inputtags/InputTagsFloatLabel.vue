<template>
  <div class="space-y-2">
    <GFormItem class="max-w-xl">
      <div class="it-float" :class="{ 'it-float--raised': tags.length > 0 }">
        <label class="it-float__label" for="it-float-tags">{{ t('技术栈', 'Technologies') }}</label>
        <GInputTags
          v-model="tags"
          input-id="it-float-tags"
          fluid
          add-on-blur
          :aria-label="t('浮动标签技术栈输入', 'Floating label technologies input')"
        />
      </div>
    </GFormItem>
    <p class="text-xs text-gray-500">
      {{ t('聚焦输入框或添加标签后，标签浮到边框上方；失焦且有标签时保持浮起，输入内容失焦会自动提交为标签。', 'The label floats above the border on focus or when tags exist; it stays raised after blur while tags remain, and typed text is committed on blur.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('官方 Float Label 的等价适配：本库无 GFloatLabel，改用 GFormItem 布局 + demo 内 scoped 浮动标签样式，聚焦 / 有值时浮起。', 'Official Float Label equivalent: the library has no GFloatLabel, so this demo combines GFormItem layout with scoped floating-label styles that raise the label on focus or when a value exists.') }}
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
.it-float {
  position: relative;
}

.it-float :deep(.g-inputtags) {
  padding-top: 0.5rem;
}

.it-float__label {
  position: absolute;
  top: 50%;
  left: 0.75rem;
  z-index: 1;
  padding: 0 0.25rem;
  border-radius: 0.25rem;
  background: #fff;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.25rem;
  pointer-events: none;
  transform: translateY(-50%);
  transition: top 0.15s ease, color 0.15s ease, font-size 0.15s ease;
}

.it-float--raised .it-float__label,
.it-float:focus-within .it-float__label {
  top: 0;
  color: #2563eb;
  font-size: 0.75rem;
}
</style>
