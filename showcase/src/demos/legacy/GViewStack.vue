<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="view in VIEWS"
        :key="view.name"
        type="button"
        :class="active === view.name ? ACTIVE_CLASS : IDLE_CLASS"
        @click="active = view.name"
      >
        {{ t(view.zh, view.en) }}
      </button>
      <label class="ml-auto flex items-center gap-2 text-sm text-gray-600">
        <input v-model="lazy" type="checkbox" class="h-4 w-4 accent-blue-600" />
        lazy
      </label>
    </div>

    <GViewStack
      :model-value="active"
      :lazy="lazy"
      class="overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <GViewStackItem v-for="view in VIEWS" :key="view.name" :name="view.name">
        <div class="space-y-3 p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm font-semibold text-gray-800">{{ t(view.zh, view.en) }}</p>
            <span class="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-500">name="{{ view.name }}"</span>
          </div>
          <p class="text-sm leading-6 text-gray-600">{{ t(view.hintZh, view.hintEn) }}</p>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              @click="bump(view.name)"
            >
              {{ t('点击计数', 'Click to count') }}
            </button>
            <span class="font-mono text-sm text-gray-700">{{ counts[view.name] }}</span>
            <span class="text-xs text-gray-400">{{ t('切换标签后计数保留', 'The count survives tab switches') }}</span>
          </div>
        </div>
      </GViewStackItem>
    </GViewStack>

    <p class="text-sm leading-6 text-gray-500">
      {{
        t(
          '非激活视图通过 v-show 隐藏并保持挂载，所以切换标签后计数不会丢失；勾选 lazy 后，从未激活过的视图在首次切换前不会挂载。',
          'Inactive views are hidden with v-show and stay mounted, so counts survive tab switches; with lazy enabled, never-activated views are not mounted until first visited.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GViewStack, GViewStackItem } from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const ACTIVE_CLASS = 'rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white'
const IDLE_CLASS =
  'rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50'

const VIEWS = [
  {
    name: 'overview',
    zh: '概览',
    en: 'Overview',
    hintZh: '概览视图展示汇总信息；此处的计数用于验证切换标签后视图状态是否保留。',
    hintEn: 'The overview view shows summary info; its counter verifies that view state survives tab switches.'
  },
  {
    name: 'details',
    zh: '明细',
    en: 'Details',
    hintZh: '明细视图与概览共用同一个 GViewStack，但各自维护独立的内容。',
    hintEn: 'The details view shares one GViewStack with overview but keeps its own content.'
  },
  {
    name: 'settings',
    zh: '设置',
    en: 'Settings',
    hintZh: '设置视图同样按需显示；栈内子项通过 name 与 modelValue 精确匹配。',
    hintEn: 'The settings view is also shown on demand; items match modelValue by name.'
  }
]

const active = ref('overview')
const lazy = ref(false)
const counts = reactive<Record<string, number>>({ overview: 0, details: 0, settings: 0 })

function bump(name: string): void {
  counts[name] += 1
}
</script>
