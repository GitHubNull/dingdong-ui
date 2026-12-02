<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
      <span class="text-xs text-gray-500">{{ t('尺寸', 'Size') }}</span>
      <button
        v-for="option in sizeOptions"
        :key="option.value"
        type="button"
        :class="size === option.value ? btnActiveClass : btnClass"
        @click="size = option.value"
      >
        {{ t(option.zh, option.en) }}
      </button>
    </div>

    <div class="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
      <GBreadcrumb
        v-if="customSeparator"
        :items="crumbItems"
        :size="size"
        link-component="a"
        @click="handleCrumbClick"
      >
        <template #separator="{ index }">
          <span class="mx-2 select-none text-gray-300">{{ index === 0 ? '/' : '·' }}</span>
        </template>
      </GBreadcrumb>
      <GBreadcrumb v-else :items="crumbItems" :size="size" link-component="a" @click="handleCrumbClick" />

      <div class="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
        <span class="text-xs text-gray-500">{{ t('进入子层级', 'Open child') }}</span>
        <button
          v-for="child in childOptions"
          :key="child"
          type="button"
          :class="btnClass"
          @click="openChild(child)"
        >
          {{ labelOf(child) }} +
        </button>
        <button type="button" :class="btnClass" @click="resetPath">{{ t('重置路径', 'Reset path') }}</button>
      </div>
    </div>

    <label class="flex w-fit items-center gap-2 text-sm text-gray-600">
      <input v-model="customSeparator" type="checkbox" class="h-4 w-4" />
      {{ t('使用 separator 插槽自定义分隔符', 'Customize the separator via slot') }}
    </label>

    <p class="text-xs text-gray-500">
      {{ t('最近点击', 'Last click') }}：{{ lastClickedKey ? labelOf(lastClickedKey) : '—' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBreadcrumb } from '../../../../src/components/ui/navigation/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const SEGMENTS = {
  home: { zh: '全部项目', en: 'All projects' },
  workspace: { zh: 'dingdong-ui', en: 'dingdong-ui' },
  docs: { zh: '文档', en: 'Docs' },
  src: { zh: 'src', en: 'src' },
  test: { zh: 'test', en: 'test' },
  components: { zh: 'components', en: 'components' },
  utils: { zh: 'utils', en: 'utils' }
} as const

type SegmentKey = keyof typeof SEGMENTS

const CHILDREN: Record<SegmentKey, SegmentKey[]> = {
  home: ['workspace', 'docs'],
  workspace: ['src', 'test'],
  docs: [],
  src: ['components', 'utils'],
  test: [],
  components: [],
  utils: []
}

const INITIAL_PATH: SegmentKey[] = ['home', 'workspace', 'src']

interface CrumbItem {
  key?: string | number
  label: string
  to?: string | object
  href?: string
  icon?: string
  disabled?: boolean
}

const path = ref<SegmentKey[]>([...INITIAL_PATH])
const size = ref<'small' | 'medium' | 'large'>('medium')
const customSeparator = ref(false)
const lastClickedKey = ref<SegmentKey | null>(null)

const sizeOptions = [
  { value: 'small', zh: '小', en: 'Small' },
  { value: 'medium', zh: '中', en: 'Medium' },
  { value: 'large', zh: '大', en: 'Large' }
] as const

function labelOf(key: SegmentKey): string {
  return t(SEGMENTS[key].zh, SEGMENTS[key].en)
}

const crumbItems = computed<CrumbItem[]>(() =>
  path.value.map((key, index) => ({
    key,
    label: labelOf(key),
    ...(index === 0 ? { icon: 'dd-project' } : {}),
    ...(index < path.value.length - 1
      ? { to: path.value.slice(0, index + 1).join('/'), href: 'javascript:void(0)' }
      : {})
  }))
)

const childOptions = computed<SegmentKey[]>(() => CHILDREN[path.value[path.value.length - 1]] ?? [])

function openChild(key: SegmentKey): void {
  path.value = [...path.value, key]
  lastClickedKey.value = key
}

function handleCrumbClick(_item: CrumbItem, index: number): void {
  const key = path.value[index]
  if (key) lastClickedKey.value = key
  path.value = path.value.slice(0, index + 1)
}

function resetPath(): void {
  path.value = [...INITIAL_PATH]
  lastClickedKey.value = null
}
</script>
