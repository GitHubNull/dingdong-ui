<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3 text-sm">
      <span class="text-gray-600">{{ t('分割方向', 'Layout') }}</span>
      <button
        v-for="option in LAYOUT_OPTIONS"
        :key="option.value"
        type="button"
        :class="layout === option.value ? ACTIVE_CLASS : IDLE_CLASS"
        @click="layout = option.value"
      >
        {{ option.label }}
      </button>
      <label class="ml-2 flex items-center gap-2 text-gray-600">
        <input v-model="disabled" type="checkbox" class="h-4 w-4 accent-blue-600" />
        {{ t('禁用拖拽', 'Disable drag') }}
      </label>
      <span class="ml-auto font-mono text-xs text-gray-500">
        {{ split.toFixed(1) }}% / {{ (100 - split).toFixed(1) }}%
      </span>
    </div>

    <div class="h-64 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <GSplitter
        :layout="layout"
        :min-size="60"
        :disabled="disabled"
        @update:split="onSplit"
      >
        <template #first>
          <div class="flex h-full flex-col items-center justify-center gap-1 bg-blue-50 text-blue-700">
            <span class="text-sm font-semibold">first</span>
            <span class="text-xs">{{ t('面板一', 'Panel one') }}</span>
          </div>
        </template>
        <template #second>
          <div class="flex h-full flex-col items-center justify-center gap-1 bg-emerald-50 text-emerald-700">
            <span class="text-sm font-semibold">second</span>
            <span class="text-xs">{{ t('面板二', 'Panel two') }}</span>
          </div>
        </template>
      </GSplitter>
    </div>

    <p class="text-sm leading-6 text-gray-500">
      {{
        t(
          '拖动中间分隔条调整两栏比例，右上角实时显示占比；勾选“禁用拖拽”后分隔条不再响应拖动。',
          'Drag the divider to resize the two panes; the live ratio is shown at the top right. Enable “Disable drag” to lock it.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSplitter } from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const ACTIVE_CLASS = 'rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white'
const IDLE_CLASS =
  'rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50'

const LAYOUT_OPTIONS = [
  { value: 'horizontal' as const, label: 'horizontal' },
  { value: 'vertical' as const, label: 'vertical' }
]

const layout = ref<'horizontal' | 'vertical'>('horizontal')
const disabled = ref(false)
const split = ref(50)

function onSplit(value: number): void {
  split.value = value
}
</script>
