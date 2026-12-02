<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :invalid="isInvalid"
      :placeholder="t('至少添加一个标签', 'Add at least one tag')"
      :aria-label="t('无效状态标签输入', 'Invalid tag input')"
    />
    <p v-if="isInvalid" class="text-xs text-red-600">
      {{ t('无效状态：至少需要一个标签', 'Invalid state: at least one tag is required') }}
    </p>
    <p v-else class="text-xs text-emerald-600">
      {{ t('有效状态：已满足至少一个标签', 'Valid state: at least one tag is present') }}
    </p>
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-50"
        @click="fillTag"
      >
        {{ t('添加 Vue', 'Add Vue') }}
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-50"
        @click="tags = []"
      >
        {{ t('清空以恢复 invalid', 'Clear to restore invalid') }}
      </button>
    </div>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Invalid 节：invalid 绑定 tags.length === 0，为空时边框转红；添加标签后恢复常态，清空再次进入无效状态。', 'Official Invalid: invalid is bound to tags.length === 0, turning the border red while empty; adding a tag restores the normal state and clearing brings it back.') }}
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
const isInvalid = computed(() => tags.value.length === 0)

function fillTag(): void {
  tags.value = ['Vue']
}
</script>
