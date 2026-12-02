<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('尺寸', 'Size') }}</span>
        <div class="flex items-center gap-1">
          <button
            v-for="option in sizeOptions"
            :key="option.en"
            type="button"
            :class="currentSize === option.value ? btnActiveClass : btnClass"
            :aria-pressed="currentSize === option.value ? 'true' : 'false'"
            @click="currentSize = option.value"
          >
            {{ t(option.zh, option.en) }}
          </button>
        </div>
      </div>
      <span class="text-xs text-gray-500">{{ t('当前尺寸', 'Current size') }}：{{ currentSizeLabel }}</span>
    </div>

    <GTreeTable :value="nodes" :size="currentSize" row-hover :table-style="{ minWidth: '50rem' }">
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Size：小 / 默认 / 大 三档切换单元格内边距与字号，类型列用 #body 插槽渲染徽标。', 'Official Size: small / default / large switch cell padding and font size in place; the Type column renders a badge through the #body slot.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { DataTableSize, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnActiveClass, btnClass, createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type BadgeVariant = 'warning' | 'info' | 'success' | 'secondary'
function typeVariant(type: string): BadgeVariant {
  if (type === '文件夹') return 'warning'
  if (type === '文档' || type === '表格') return 'info'
  if (type === '设计稿' || type === '图片' || type === '代码') return 'success'
  return 'secondary'
}

interface SizeOption {
  value: DataTableSize | undefined
  zh: string
  en: string
}

const sizeOptions: SizeOption[] = [
  { value: 'small', zh: '小', en: 'Small' },
  { value: undefined, zh: '默认', en: 'Normal' },
  { value: 'large', zh: '大', en: 'Large' }
]
const currentSize = ref<DataTableSize | undefined>(undefined)
const nodes = ref<TreeNode[]>(createTreeTableNodes())

const currentSizeLabel = computed(() => {
  const option = sizeOptions.find(item => item.value === currentSize.value)
  return option ? t(option.zh, option.en) : ''
})
</script>
