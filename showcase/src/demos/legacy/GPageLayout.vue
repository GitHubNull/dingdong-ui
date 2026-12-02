<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end gap-4 text-sm">
      <div class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('侧栏位置', 'Aside position') }}</span>
        <div class="flex gap-1">
          <button
            v-for="option in POSITION_OPTIONS"
            :key="option.value"
            type="button"
            :class="asidePosition === option.value ? ACTIVE_CLASS : IDLE_CLASS"
            @click="asidePosition = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ t('侧栏宽度', 'Aside width') }}</span>
        <select v-model="asideWidth" class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700">
          <option v-for="option in WIDTH_OPTIONS" :key="option" :value="option">{{ option }}</option>
        </select>
      </label>

      <p class="pb-1.5 text-xs text-gray-400">
        {{ t('视口 ≤768px 时侧栏自动堆叠到内容上方（stackBelow="md"）', 'Below 768px the aside stacks above the content (stackBelow="md")') }}
      </p>
    </div>

    <div class="h-96 overflow-hidden rounded-xl border border-gray-200">
      <GPageLayout :aside-width="asideWidth" :aside-position="asidePosition" stack-below="md">
        <template #header>
          <div class="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2.5">
            <span class="text-sm font-semibold text-gray-800">header</span>
            <span class="rounded bg-white px-2 py-0.5 text-xs text-gray-500">{{ t('页头插槽', 'Header slot') }}</span>
          </div>
        </template>

        <template #aside>
          <nav
            class="h-full space-y-1 border-gray-200 bg-gray-50/70 p-2"
            :class="asidePosition === 'left' ? 'border-r' : 'border-l'"
          >
            <button
              v-for="(item, index) in NAV_ITEMS"
              :key="item.zh"
              type="button"
              :class="index === activeNav ? NAV_ACTIVE_CLASS : NAV_IDLE_CLASS"
              @click="activeNav = index"
            >
              {{ t(item.zh, item.en) }}
            </button>
          </nav>
        </template>

        <div class="h-full overflow-y-auto p-4">
          <h3 class="text-base font-semibold text-gray-900">
            {{ t('内容区', 'Main content') }}：{{ t(NAV_ITEMS[activeNav].zh, NAV_ITEMS[activeNav].en) }}
          </h3>
          <p class="mt-2 text-sm leading-6 text-gray-600">
            {{
              t(
                '默认插槽渲染在 main 中，自动占据页头、页脚与侧栏之外的剩余空间；侧栏宽度由 asideWidth 控制。',
                'The default slot renders inside main and fills the space left by the header, footer and aside; the aside width is controlled by asideWidth.'
              )
            }}
          </p>
          <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div class="rounded-lg border border-gray-200 bg-white p-3">
              <p class="text-xs text-gray-400">{{ t('卡片一', 'Card one') }}</p>
              <p class="mt-1 text-sm font-medium text-gray-800">{{ t('页头 + 侧栏 + 内容 + 页脚', 'Header + aside + main + footer') }}</p>
            </div>
            <div class="rounded-lg border border-gray-200 bg-white p-3">
              <p class="text-xs text-gray-400">{{ t('卡片二', 'Card two') }}</p>
              <p class="mt-1 text-sm font-medium text-gray-800">{{ t('纯 CSS 骨架，不接管滚动', 'Pure CSS skeleton, no scroll handling') }}</p>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-500">
            <span>footer</span>
            <span>{{ t('页脚插槽', 'Footer slot') }}</span>
          </div>
        </template>
      </GPageLayout>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPageLayout } from '../../../../src/components/ui/layout/index.ts'
import type { PageAsidePosition } from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const ACTIVE_CLASS = 'rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white'
const IDLE_CLASS =
  'rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50'
const NAV_ACTIVE_CLASS = 'block w-full rounded-md bg-blue-600 px-2.5 py-1.5 text-left text-xs font-medium text-white'
const NAV_IDLE_CLASS =
  'block w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-gray-600 hover:bg-gray-100'

const POSITION_OPTIONS: Array<{ value: PageAsidePosition; label: string }> = [
  { value: 'left', label: 'left' },
  { value: 'right', label: 'right' }
]
const WIDTH_OPTIONS = ['160px', '220px', '280px']
const NAV_ITEMS = [
  { zh: '概览', en: 'Overview' },
  { zh: '任务', en: 'Tasks' },
  { zh: '报告', en: 'Reports' },
  { zh: '设置', en: 'Settings' }
]

const asidePosition = ref<PageAsidePosition>('left')
const asideWidth = ref('220px')
const activeNav = ref(0)
</script>
