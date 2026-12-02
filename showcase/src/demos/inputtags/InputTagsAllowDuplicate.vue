<template>
  <div class="space-y-2">
    <label class="flex w-fit items-center gap-2 text-sm text-gray-700">
      <input v-model="allowDuplicate" type="checkbox" class="h-4 w-4" />
      {{ t('允许重复标签（allowDuplicate）', 'Allow duplicate tags (allowDuplicate)') }}
    </label>
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :allow-duplicate="allowDuplicate"
      :placeholder="t('再输入一次 a 试试', 'Try entering a again')"
      :aria-label="t('允许重复标签输入', 'Duplicate-allowed tag input')"
    />
    <p class="text-xs text-gray-500">
      {{ t('当前标签', 'Current tags') }}：{{ tags.length ? tags.join(' / ') : t('无', 'none') }}（{{ tags.length }}）
    </p>
    <p class="text-xs" :class="allowDuplicate ? 'text-emerald-600' : 'text-gray-400'">
      {{ allowDuplicate
        ? t('重复输入会被保留；大小写不同的值也视为不同标签', 'Duplicates are kept; values differing only in case are also allowed')
        : t('重复输入会被忽略（a 与 A 视为不同值）', 'Duplicate entries are ignored (a and A count as different values)') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Allow Duplicate 节：allowDuplicate 开启后同名标签可重复添加，初始 a、A、a 展示大小写敏感；取消勾选可对比拒绝效果。', 'Official Allow Duplicate: allowDuplicate lets the same value repeat; the initial a, A, a shows case sensitivity. Uncheck to compare the rejection behaviour.') }}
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

const allowDuplicate = ref(true)
const tags = ref<string[]>(['a', 'A', 'a'])
</script>
