<template>
  <div class="space-y-6">
    <section>
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h4 class="text-sm font-semibold text-gray-700">{{ t('调节进度', 'Adjust progress') }}</h4>
        <label class="inline-flex items-center gap-2 text-sm text-gray-600">
          <input v-model="showInfo" type="checkbox" class="h-4 w-4 rounded border-gray-300 accent-primary-600" />
          {{ t('显示数值', 'Show value') }}
        </label>
      </div>
      <div class="grid max-w-xl gap-4">
        <GProgress class="[&_.g-progress\_\_track]:h-2" :percent="percent" :status="status" :show-info="showInfo" />
        <input
          v-model.number="percent"
          type="range"
          min="0"
          max="100"
          class="h-2 w-full cursor-pointer accent-primary-600"
          :aria-label="t('进度百分比', 'Progress percent')"
        />
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        <button
          v-for="item in statuses"
          :key="item.value"
          type="button"
          :class="status === item.value ? btnActiveClass : btnClass"
          @click="status = item.value"
        >
          {{ t(item.zh, item.en) }}
        </button>
      </div>
      <p class="mt-2 text-sm text-gray-500">
        {{ t('当前进度', 'Current progress') }}：{{ percent }}% · status = {{ status }}
      </p>
    </section>

    <section>
      <h4 class="mb-3 text-sm font-semibold text-gray-700">{{ t('状态对比', 'Status comparison') }}</h4>
      <div class="grid max-w-xl gap-3">
        <div v-for="item in statuses" :key="item.value">
          <GProgress class="[&_.g-progress\_\_track]:h-2" :percent="68" :status="item.value" />
        </div>
      </div>
    </section>

    <section>
      <h4 class="mb-3 text-sm font-semibold text-gray-700">{{ t('自定义格式与颜色', 'Custom format and color') }}</h4>
      <div class="grid max-w-xl gap-4">
        <GProgress class="[&_.g-progress\_\_track]:h-2" :percent="percent" :status="status">
          <template #format="{ percent: value }">{{ t('已完成', 'Completed') }} {{ value }} / 100</template>
        </GProgress>
        <GProgress class="[&_.g-progress\_\_track]:h-2" :percent="42" stroke-color="#8b5cf6" />
      </div>
      <p class="mt-2 text-xs text-gray-400">
        {{ t('format 插槽接收 percent，strokeColor 在 normal 状态下生效。', 'The format slot receives percent; strokeColor applies in the normal status.') }}
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GProgress } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type ProgressStatus = 'normal' | 'success' | 'warning' | 'danger'

const percent = ref(36)
const showInfo = ref(true)
const status = ref<ProgressStatus>('normal')

const statuses = [
  { value: 'normal', zh: '进行中', en: 'Normal' },
  { value: 'success', zh: '成功', en: 'Success' },
  { value: 'warning', zh: '警告', en: 'Warning' },
  { value: 'danger', zh: '危险', en: 'Danger' }
] as const
</script>
