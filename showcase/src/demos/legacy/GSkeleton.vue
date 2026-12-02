<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gray-600">
      <label v-for="item in checkboxItems" :key="item.key" class="inline-flex items-center gap-2">
        <input v-model="item.model.value" type="checkbox" class="h-4 w-4 rounded border-gray-300 accent-primary-600" />
        {{ t(item.zh, item.en) }}
      </label>
      <div class="flex items-center gap-2">
        <span>{{ t('尺寸', 'Size') }}</span>
        <button
          v-for="item in sizes"
          :key="item.value"
          type="button"
          :class="size === item.value ? btnActiveClass : btnClass"
          @click="size = item.value"
        >
          {{ item.value }}
        </button>
      </div>
      <div class="flex items-center gap-2">
        <span>{{ t('方向', 'Direction') }}</span>
        <button
          v-for="item in directions"
          :key="item.value"
          type="button"
          :class="direction === item.value ? btnActiveClass : btnClass"
          @click="direction = item.value"
        >
          {{ item.value }}
        </button>
      </div>
    </div>

    <div class="max-w-md">
      <GSkeleton
        v-if="loading"
        class="rounded-xl border border-gray-200 bg-white p-4"
        :avatar="showAvatar ? { size: 'medium', shape: 'circle' } : false"
        :title="showTitle"
        :paragraph="showParagraph ? { rows: 3 } : false"
        :animated="animated"
        :size="size"
        :direction="direction"
      />
      <div v-else class="rounded-xl border border-gray-200 bg-white p-4">
        <div class="flex items-center gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
            AL
          </span>
          <div>
            <p class="text-sm font-semibold text-gray-900">Ada Lovelace</p>
            <p class="text-xs text-gray-500">{{ t('分析机先驱', 'Pioneer of the Analytical Engine') }}</p>
          </div>
        </div>
        <p class="mt-3 text-sm leading-6 text-gray-600">
          {{ t('内容加载完成后由真实卡片替换骨架屏，骨架结构可按需组合。', 'Once loading finishes, the real card replaces the skeleton; the skeleton structure is composable.') }}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :class="btnActiveClass" @click="reload">{{ t('重新加载', 'Reload') }}</button>
      <span class="text-xs text-gray-400">
        {{ loading ? t('骨架屏展示中…', 'Skeleton is showing…') : t('内容已加载', 'Content loaded') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSkeleton } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type SkeletonSize = 'small' | 'medium' | 'large'
type SkeletonDirection = 'horizontal' | 'vertical'

const loading = ref(true)
const showAvatar = ref(true)
const showTitle = ref(true)
const showParagraph = ref(true)
const animated = ref(true)
const size = ref<SkeletonSize>('medium')
const direction = ref<SkeletonDirection>('horizontal')

const checkboxItems = [
  { key: 'avatar', model: showAvatar, zh: '头像', en: 'Avatar' },
  { key: 'title', model: showTitle, zh: '标题', en: 'Title' },
  { key: 'paragraph', model: showParagraph, zh: '段落', en: 'Paragraph' },
  { key: 'animated', model: animated, zh: '扫光动画', en: 'Animated' }
]

const sizes = [{ value: 'small' }, { value: 'medium' }, { value: 'large' }] as const
const directions = [{ value: 'horizontal' }, { value: 'vertical' }] as const

let timer: ReturnType<typeof setTimeout> | undefined

function reload(): void {
  if (timer) clearTimeout(timer)
  loading.value = true
  timer = setTimeout(() => {
    loading.value = false
    timer = undefined
  }, 1600)
}

onMounted(reload)
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>
