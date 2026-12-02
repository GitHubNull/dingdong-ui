<template>
  <div class="space-y-4">
    <GPanel :header="t('基础信息', 'Basic information')" collapsible @toggle="onToggle">
      <dl class="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
        <div class="flex items-center justify-between gap-4 border-b border-gray-100 pb-2">
          <dt class="text-gray-500">{{ t('组件', 'Component') }}</dt>
          <dd class="font-medium text-gray-900">GPanel</dd>
        </div>
        <div class="flex items-center justify-between gap-4 border-b border-gray-100 pb-2">
          <dt class="text-gray-500">{{ t('折叠方式', 'Collapse mode') }}</dt>
          <dd class="font-medium text-gray-900">collapsible</dd>
        </div>
        <div class="flex items-center justify-between gap-4 border-b border-gray-100 pb-2">
          <dt class="text-gray-500">{{ t('标题来源', 'Header source') }}</dt>
          <dd class="font-medium text-gray-900">header prop</dd>
        </div>
        <div class="flex items-center justify-between gap-4 border-b border-gray-100 pb-2">
          <dt class="text-gray-500">{{ t('内容区', 'Content') }}</dt>
          <dd class="font-medium text-gray-900">{{ t('默认插槽', 'Default slot') }}</dd>
        </div>
      </dl>
    </GPanel>

    <GPanel collapsible @toggle="onToggle">
      <template #header>
        <span class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
          {{ t('自定义标题与操作区', 'Custom header and actions') }}
        </span>
      </template>
      <template #actions>
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50"
          @click.stop="refresh"
        >
          {{ t('刷新', 'Refresh') }}
        </button>
      </template>
      <div class="space-y-2 text-sm text-gray-600">
        <p>
          {{
            t(
              'header 插槽放置自定义标题，actions 插槽放置操作按钮；点击标题栏任意位置都能折叠或展开。',
              'The header slot renders a custom title and the actions slot hosts buttons; clicking anywhere on the header collapses or expands it.'
            )
          }}
        </p>
        <p class="text-xs text-gray-500">
          {{ t('最近刷新', 'Last refresh') }}：{{ lastRefresh || t('尚未刷新', 'Not refreshed yet') }}
        </p>
      </div>
    </GPanel>

    <GPanel :header="t('默认折叠', 'Collapsed by default')" collapsible default-collapsed @toggle="onToggle">
      <p class="text-sm text-gray-600">
        {{
          t(
            'defaultCollapsed 只在首次渲染时生效，后续展开状态由组件内部维护。',
            'defaultCollapsed only applies on first render; the component keeps the open state afterwards.'
          )
        }}
      </p>
    </GPanel>

    <GPanel :header="t('不可折叠', 'Not collapsible')">
      <p class="text-sm text-gray-600">
        {{
          t(
            '未设置 collapsible 时没有折叠按钮，标题栏也不响应点击。',
            'Without collapsible there is no toggle button and the header ignores clicks.'
          )
        }}
      </p>
    </GPanel>

    <p class="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
      {{ t('toggle 事件', 'toggle event') }}：{{ lastToggleText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPanel } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const lastToggle = ref<boolean | null>(null)
const lastRefresh = ref('')

const lastToggleText = computed(() => {
  if (lastToggle.value === null) return t('尚未切换', 'No toggle yet')
  return lastToggle.value ? t('已折叠', 'Collapsed') : t('已展开', 'Expanded')
})

function onToggle(collapsed: boolean): void {
  lastToggle.value = collapsed
}

function refresh(): void {
  lastRefresh.value = new Date().toLocaleTimeString()
}
</script>
