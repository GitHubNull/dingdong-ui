<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end gap-4 text-sm">
      <div class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('排布模式', 'Mode') }}</span>
        <div class="flex gap-1">
          <button
            type="button"
            :class="autoMode ? IDLE_CLASS : ACTIVE_CLASS"
            @click="autoMode = false"
          >
            {{ t('固定列数', 'Fixed columns') }}
          </button>
          <button
            type="button"
            :class="autoMode ? ACTIVE_CLASS : IDLE_CLASS"
            @click="autoMode = true"
          >
            {{ t('最小列宽', 'Min item width') }}
          </button>
        </div>
      </div>

      <div v-if="!autoMode" class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('列数', 'Columns') }}</span>
        <div class="flex gap-1">
          <button
            v-for="n in COL_OPTIONS"
            :key="n"
            type="button"
            :class="cols === n ? ACTIVE_CLASS : IDLE_CLASS"
            @click="cols = n"
          >
            {{ n }}
          </button>
        </div>
      </div>

      <label v-else class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">minItem</span>
        <select
          v-model="minItem"
          class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700"
        >
          <option v-for="option in MIN_ITEM_OPTIONS" :key="option" :value="option">{{ option }}</option>
        </select>
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('间距', 'Gap') }}</span>
        <select v-model="gap" class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700">
          <option v-for="option in GAP_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
    </div>

    <GGrid
      :cols="cols"
      :min-item="autoMode ? minItem : undefined"
      :gap="gap"
      class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3"
    >
      <div
        v-for="n in 8"
        :key="n"
        class="flex h-16 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-sm font-semibold text-blue-700"
      >
        {{ n }}
      </div>
    </GGrid>

    <p class="text-sm leading-6 text-gray-500">
      {{
        t(
          '固定模式由 cols 决定列数；最小列宽模式下 minItem 生效、cols 被忽略，列数随容器宽度自动适配。还可以给 cols 传断点对象让不同视口使用不同列数。',
          'In fixed mode cols sets the column count; in min-item mode minItem takes over and cols is ignored, so columns auto-fit the container width. cols also accepts a breakpoint object for viewport-aware column counts.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GGrid } from '../../../../src/components/ui/layout/index.ts'
import type { LayoutGap } from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const ACTIVE_CLASS = 'rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white'
const IDLE_CLASS =
  'rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50'

const COL_OPTIONS = [1, 2, 3, 4]
const MIN_ITEM_OPTIONS = ['8rem', '12rem', '16rem']
const GAP_OPTIONS: Array<{ value: LayoutGap; label: string }> = [
  { value: 'none', label: 'none' },
  { value: 'xs', label: 'xs' },
  { value: 'sm', label: 'sm' },
  { value: 'md', label: 'md' },
  { value: 'lg', label: 'lg' },
  { value: 'xl', label: 'xl' }
]

const autoMode = ref(false)
const cols = ref(3)
const minItem = ref('12rem')
const gap = ref<LayoutGap>('md')
</script>
