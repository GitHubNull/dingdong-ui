<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end gap-4 text-sm">
      <div class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('方向', 'Direction') }}</span>
        <div class="flex gap-1">
          <button
            v-for="option in DIRECTION_OPTIONS"
            :key="option.value"
            type="button"
            :class="direction === option.value ? ACTIVE_CLASS : IDLE_CLASS"
            @click="direction = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('间距', 'Gap') }}</span>
        <select v-model="gap" class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700">
          <option v-for="option in GAP_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('主轴分布', 'Justify') }}</span>
        <select v-model="justify" class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700">
          <option v-for="option in JUSTIFY_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('交叉轴对齐', 'Align') }}</span>
        <select v-model="align" class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700">
          <option v-for="option in ALIGN_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>

      <label class="flex items-center gap-2 pb-1.5 text-gray-600">
        <input v-model="wrap" type="checkbox" class="h-4 w-4 accent-blue-600" />
        wrap
      </label>

      <label class="flex items-center gap-2 pb-1.5 text-gray-600">
        <input v-model="narrow" type="checkbox" class="h-4 w-4 accent-blue-600" />
        {{ t('窄容器', 'Narrow container') }}
      </label>
    </div>

    <GStack
      :direction="direction"
      :gap="gap"
      :align="align"
      :justify="justify"
      :wrap="wrap"
      :class="[
        direction === 'column' ? 'h-72' : 'h-56',
        narrow ? 'max-w-sm' : 'w-full'
      ]"
      class="overflow-x-auto rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3"
    >
      <div
        v-for="(size, index) in ITEM_SIZES"
        :key="index"
        :class="size"
        class="flex w-20 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-medium text-blue-700"
      >
        {{ index + 1 }}
      </div>
    </GStack>

    <p class="font-mono text-xs text-gray-500">
      direction={{ direction }} · gap={{ gap }} · justify={{ justify }} · align={{ align }} · wrap={{ wrap }}
    </p>
    <p class="text-sm leading-6 text-gray-500">
      {{
        t(
          '切换方向、间距与对齐后直接观察 6 个方块的位置变化；勾选“窄容器”后配合 wrap 可在空间不足时换行。',
          'Change direction, gap and alignment to watch the six blocks reflow; enable “Narrow container” with wrap to see wrapping when space runs out.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GStack } from '../../../../src/components/ui/layout/index.ts'
import type {
  LayoutGap,
  StackAlign,
  StackDirection,
  StackJustify
} from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const ACTIVE_CLASS = 'rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white'
const IDLE_CLASS =
  'rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50'

const DIRECTION_OPTIONS: Array<{ value: StackDirection; label: string }> = [
  { value: 'row', label: 'row' },
  { value: 'column', label: 'column' }
]
const GAP_OPTIONS: Array<{ value: LayoutGap; label: string }> = [
  { value: 'none', label: 'none' },
  { value: 'xs', label: 'xs' },
  { value: 'sm', label: 'sm' },
  { value: 'md', label: 'md' },
  { value: 'lg', label: 'lg' },
  { value: 'xl', label: 'xl' }
]
const JUSTIFY_OPTIONS: Array<{ value: StackJustify; label: string }> = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'between', label: 'between' },
  { value: 'around', label: 'around' },
  { value: 'evenly', label: 'evenly' }
]
const ALIGN_OPTIONS: Array<{ value: StackAlign; label: string }> = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'stretch', label: 'stretch' },
  { value: 'baseline', label: 'baseline' }
]
// 高度不同的方块让 align 的差异可被观察；使用 min-h 以便 stretch 能拉伸
const ITEM_SIZES = ['min-h-8', 'min-h-12', 'min-h-16', 'min-h-10', 'min-h-14', 'min-h-8']

const direction = ref<StackDirection>('row')
const gap = ref<LayoutGap>('md')
const justify = ref<StackJustify>('start')
const align = ref<StackAlign>('stretch')
const wrap = ref(false)
const narrow = ref(false)
</script>
