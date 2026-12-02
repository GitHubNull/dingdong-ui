<template>
  <div class="space-y-6">
    <section>
      <h4 class="mb-2 text-sm font-semibold text-gray-700">{{ t('语义变体', 'Semantic variants') }}</h4>
      <div class="flex flex-wrap gap-2">
        <GBadge v-for="item in semanticVariants" :key="item.value" :variant="item.value">
          {{ t(item.zh, item.en) }}
        </GBadge>
      </div>
    </section>

    <section>
      <h4 class="mb-2 text-sm font-semibold text-gray-700">{{ t('HTTP 方法', 'HTTP methods') }}</h4>
      <div class="flex flex-wrap gap-2">
        <GBadge v-for="item in methodVariants" :key="item.value" :variant="item.value">{{ item.label }}</GBadge>
      </div>
    </section>

    <section>
      <h4 class="mb-2 text-sm font-semibold text-gray-700">{{ t('状态标记', 'Status markers') }}</h4>
      <div class="flex flex-wrap gap-2">
        <GBadge v-for="item in statusVariants" :key="item.value" :variant="item.value">
          {{ t(item.zh, item.en) }}
        </GBadge>
      </div>
    </section>

    <section>
      <h4 class="mb-2 text-sm font-semibold text-gray-700">{{ t('尺寸', 'Sizes') }}</h4>
      <div class="flex flex-wrap items-center gap-2">
        <GBadge v-for="size in sizes" :key="size" :size="size" variant="primary">{{ size }}</GBadge>
      </div>
    </section>

    <section>
      <h4 class="mb-2 text-sm font-semibold text-gray-700">{{ t('动态计数', 'Dynamic counter') }}</h4>
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-sm text-gray-600">{{ t('待处理任务', 'Pending tasks') }}</span>
        <GBadge :variant="count > 0 ? 'danger' : 'status-default'" size="lg">{{ count }}</GBadge>
        <button type="button" :class="btnClass" @click="count += 1">+1</button>
        <button type="button" :class="btnClass" :disabled="count === 0" @click="count = 0">
          {{ t('清零', 'Reset') }}
        </button>
      </div>
      <p class="mt-2 text-xs text-gray-400">
        {{ t('默认插槽承载计数，超过 0 时切换为 danger 变体。', 'The default slot carries the count; it switches to the danger variant when above zero.') }}
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge } from '../../../../src/components/ui/display/index.ts'
import { btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const semanticVariants = [
  { value: 'default', zh: '默认', en: 'Default' },
  { value: 'primary', zh: '主要', en: 'Primary' },
  { value: 'secondary', zh: '次要', en: 'Secondary' },
  { value: 'success', zh: '成功', en: 'Success' },
  { value: 'warning', zh: '警告', en: 'Warning' },
  { value: 'danger', zh: '危险', en: 'Danger' },
  { value: 'info', zh: '信息', en: 'Info' }
] as const

const methodVariants = [
  { value: 'method-get', label: 'GET' },
  { value: 'method-post', label: 'POST' },
  { value: 'method-put', label: 'PUT' },
  { value: 'method-delete', label: 'DELETE' },
  { value: 'method-patch', label: 'PATCH' },
  { value: 'method-other', label: 'OTHER' }
] as const

const statusVariants = [
  { value: 'status-success', zh: '在线', en: 'Online' },
  { value: 'status-info', zh: '同步中', en: 'Syncing' },
  { value: 'status-warning', zh: '待确认', en: 'Pending' },
  { value: 'status-danger', zh: '异常', en: 'Error' },
  { value: 'status-default', zh: '离线', en: 'Offline' }
] as const

const sizes = ['small', 'sm', 'md', 'lg'] as const

const count = ref(3)
</script>
