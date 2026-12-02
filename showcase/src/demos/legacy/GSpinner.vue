<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end gap-8">
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="circle" :size="32" />
        <span class="text-xs text-gray-500">circle · 32</span>
      </div>
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="dots" :size="32" color="#10b981" />
        <span class="text-xs text-gray-500">dots · green</span>
      </div>
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="bars" :size="48" color="#f59e0b" />
        <span class="text-xs text-gray-500">bars · 48</span>
      </div>
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="pulse" :size="40" color="#ef4444" />
        <span class="text-xs text-gray-500">pulse · red</span>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-4">
      <label class="flex items-center gap-2 text-sm text-gray-700">
        {{ t('动画速度', 'Animation speed') }}
        <select :value="speed" :class="inputClass" @change="onSpeedChange">
          <option value="slow">slow</option>
          <option value="normal">normal</option>
          <option value="fast">fast</option>
        </select>
      </label>
      <GSpinner type="circle" :size="48" color="#6366f1" :speed="speed" />
      <span class="text-sm text-gray-500">
        {{ t('speed 控制动画速度：slow 更慢、fast 更快。', 'speed controls the animation pace: slow is slower and fast is quicker.') }}
      </span>
    </div>

    <div class="flex flex-wrap items-end gap-6">
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="circle" :size="16" />
        <span class="text-xs text-gray-500">size 16</span>
      </div>
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="circle" :size="32" />
        <span class="text-xs text-gray-500">size 32</span>
      </div>
      <div class="flex flex-col items-center gap-2">
        <GSpinner type="circle" :size="64" />
        <span class="text-xs text-gray-500">size 64</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSpinner } from '../../../../src/components/ui/feedback/index.ts'
import { inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type SpinnerSpeed = 'slow' | 'normal' | 'fast'

const speed = ref<SpinnerSpeed>('normal')

function onSpeedChange(event: Event): void {
  speed.value = (event.target as HTMLSelectElement).value as SpinnerSpeed
}
</script>
