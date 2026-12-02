<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :class="btnActiveClass" :disabled="loading" @click="simulate">
        {{ loading ? t('加载中…', 'Loading…') : t('模拟加载 2 秒', 'Simulate a 2s load') }}
      </button>
      <label class="flex items-center gap-2 text-sm text-gray-700">
        {{ t('指示器样式', 'Spinner type') }}
        <select :value="spinnerType" :class="inputClass" @change="onSpinnerTypeChange">
          <option value="circle">circle</option>
          <option value="dots">dots</option>
          <option value="bars">bars</option>
          <option value="pulse">pulse</option>
        </select>
      </label>
    </div>

    <div class="rounded-lg border border-gray-200 bg-white p-4">
      <p class="text-sm text-gray-600">
        {{ t('内联加载：overlay 为 false 时只占内容区，适合局部刷新。', 'Inline loading: with overlay set to false it occupies only the content area, suited to partial refresh.') }}
      </p>
      <div class="mt-3 rounded-lg bg-gray-50">
        <GLoading
          :model-value="true"
          :overlay="false"
          size="small"
          :spinner-type="spinnerType"
          :text="t('正在加载数据…', 'Loading data…')"
        />
      </div>
    </div>

    <GLoading v-model="loading" :spinner-type="spinnerType" :text="t('加载中，请稍候…', 'Loading, please wait…')" />

    <p class="text-sm text-gray-500">
      {{ t('遮罩加载由 v-model 控制，2 秒后自动结束；内联加载常驻以对比布局差异。', 'The overlay loading is controlled by v-model and ends automatically after 2 seconds; the inline one stays visible to compare layouts.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GLoading } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type SpinnerType = 'circle' | 'dots' | 'bars' | 'pulse'

const loading = ref(false)
const spinnerType = ref<SpinnerType>('circle')
let timer: number | undefined

function onSpinnerTypeChange(event: Event): void {
  spinnerType.value = (event.target as HTMLSelectElement).value as SpinnerType
}

function simulate(): void {
  loading.value = true
  if (timer !== undefined) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    loading.value = false
    timer = undefined
  }, 2000)
}

onUnmounted(() => {
  if (timer !== undefined) window.clearTimeout(timer)
})
</script>
