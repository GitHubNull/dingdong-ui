<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="option in variantOptions"
        :key="option.value"
        type="button"
        :class="variant === option.value ? btnActiveClass : btnClass"
        @click="variant = option.value"
      >
        {{ t(option.zh, option.en) }}
      </button>
      <span class="ml-auto text-xs text-gray-500">
        {{ filteredNames.length }} / {{ DD_ICON_NAMES.length }} {{ t('个图标', 'icons') }}
      </span>
    </div>

    <input
      v-model="query"
      type="text"
      :class="inputClass"
      class="w-full sm:w-72"
      :placeholder="t('筛选图标名，如 proxy / empty', 'Filter icon names, e.g. proxy / empty')"
    />

    <div class="grid gap-4 md:grid-cols-[16rem_minmax(0,1fr)]">
      <div class="rounded-lg border border-gray-200 bg-white p-4">
        <div class="flex h-32 items-center justify-center rounded-md bg-gray-50">
          <span :class="activeColor.textClass">
            <DdIcon :name="selectedName" :size="previewSize" :variant="variant" />
          </span>
        </div>
        <p class="mt-2 break-all text-center font-mono text-xs text-gray-600">{{ selectedName }}</p>

        <div class="mt-3 space-y-2">
          <div class="flex flex-wrap items-center gap-1">
            <span class="w-10 text-xs text-gray-500">{{ t('尺寸', 'Size') }}</span>
            <button
              v-for="size in sizeOptions"
              :key="size"
              type="button"
              :class="previewSize === size ? chipOnClass : chipOffClass"
              @click="previewSize = size"
            >
              {{ size }}
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-1">
            <span class="w-10 text-xs text-gray-500">{{ t('颜色', 'Color') }}</span>
            <button
              v-for="color in colorOptions"
              :key="color.key"
              type="button"
              :class="[
                color.textClass,
                'rounded border bg-white px-2 py-0.5 text-xs font-semibold',
                colorKey === color.key ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200'
              ]"
              @click="colorKey = color.key"
            >
              {{ t(color.zh, color.en) }}
            </button>
          </div>
        </div>

        <p class="mt-3 text-xs leading-5 text-gray-500">
          {{ t('图标颜色随 currentColor 继承；琥珀色点缀为设计固定值。', 'Icons inherit currentColor; amber accents are fixed by design.') }}
        </p>
      </div>

      <div class="min-w-0">
        <div class="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-8">
          <button
            v-for="name in filteredNames"
            :key="name"
            type="button"
            :title="name"
            :aria-label="name"
            :class="[
              'flex min-w-0 flex-col items-center gap-1 rounded-md border px-1 py-2 transition-colors',
              selectedName === name
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            ]"
            @click="selectedName = name"
          >
            <DdIcon :name="name" :size="20" :variant="variant" />
            <span class="w-full truncate text-center text-[10px] leading-3">{{ name }}</span>
          </button>
        </div>
        <p
          v-if="filteredNames.length === 0"
          class="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500"
        >
          {{ t('没有匹配的图标', 'No icons match the filter') }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { DdIcon, DD_ICON_NAMES } from '../../../../src/components/ui/icon/index.ts'
import type { DdIconName } from '../../../../src/components/ui/icon/index.ts'
import { btnActiveClass, btnClass, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const query = ref('')
const selectedName = ref<DdIconName>('dd-proxy')
const previewSize = ref(64)
const variant = ref<'line' | 'solid'>('line')
const colorKey = ref('blue')

const variantOptions = [
  { value: 'line', zh: '线性', en: 'Line' },
  { value: 'solid', zh: '实心', en: 'Solid' }
] as const

const sizeOptions = [16, 24, 32, 48, 64]

const colorOptions = [
  { key: 'slate', zh: '灰', en: 'Slate', textClass: 'text-slate-700' },
  { key: 'blue', zh: '蓝', en: 'Blue', textClass: 'text-blue-600' },
  { key: 'emerald', zh: '绿', en: 'Green', textClass: 'text-emerald-600' },
  { key: 'amber', zh: '橙', en: 'Amber', textClass: 'text-amber-600' },
  { key: 'rose', zh: '红', en: 'Red', textClass: 'text-rose-600' },
  { key: 'violet', zh: '紫', en: 'Violet', textClass: 'text-violet-600' }
]

const activeColor = computed(() => colorOptions.find((color) => color.key === colorKey.value) ?? colorOptions[1])

const filteredNames = computed<DdIconName[]>(() => {
  const keyword = query.value.trim().toLowerCase()
  return keyword ? DD_ICON_NAMES.filter((name) => name.includes(keyword)) : [...DD_ICON_NAMES]
})

const chipOnClass = 'rounded border border-blue-600 bg-blue-600 px-2 py-0.5 text-xs font-medium text-white'
const chipOffClass =
  'rounded border border-gray-300 bg-white px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-100'
</script>
