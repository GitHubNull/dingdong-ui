<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      delimiter=","
      add-on-paste
      :placeholder="t('输入后按 Enter 或逗号添加', 'Type a tag and press Enter or comma')"
      :aria-label="t('分隔符标签输入', 'Delimiter tag input')"
    />
    <div class="flex flex-wrap items-center gap-3">
      <button
        type="button"
        class="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-50"
        @click="fillSample"
      >
        {{ t('填入粘贴拆分结果：Vue, React, Svelte', 'Fill paste result: Vue, React, Svelte') }}
      </button>
      <span class="text-xs text-gray-500">
        {{ t('已添加', 'Added') }}：{{ tags.length ? tags.join(' / ') : t('无', 'none') }}
      </span>
    </div>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Delimiter 节：delimiter="," 让逗号与 Enter 都能创建标签；add-on-paste 把粘贴文本按逗号拆分。也可在输入框中直接粘贴 “Vue, React, Svelte” 体验。', 'Official Delimiter: delimiter="," lets commas as well as Enter add tags; add-on-paste splits pasted text by the delimiter. Paste "Vue, React, Svelte" into the input to try it.') }}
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

const tags = ref<string[]>([])

function fillSample(): void {
  tags.value = ['Vue', 'React', 'Svelte']
}
</script>
