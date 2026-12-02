<template>
  <aside class="hidden xl:block">
    <div class="sticky top-24 space-y-8 text-sm">
      <div>
        <p class="mb-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
          {{ t('资源', 'Resources') }}
        </p>
        <ul class="space-y-2">
          <li v-for="r in resources" :key="r.label">
            <span class="block text-gray-600">{{ r.label }}</span>
            <code v-if="r.code" class="text-[12px] text-gray-400">{{ r.code }}</code>
          </li>
        </ul>
      </div>
      <div v-if="items.length">
        <p class="mb-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
          {{ t('本页目录', 'On this page') }}
        </p>
        <ul class="max-h-[calc(100vh-12rem)] space-y-1.5 overflow-y-auto border-l border-gray-200 pr-1">
          <li v-for="item in items" :key="item.id">
            <a
              href="javascript:void(0)"
              class="-ml-px block border-l py-0.5 pl-3 transition-colors"
              :class="[
                depthClass[item.depth ?? 1],
                item.id === activeId
                  ? 'border-gray-900 font-medium text-gray-900'
                  : 'border-transparent text-gray-500 hover:border-gray-400 hover:text-gray-900'
              ]"
              @click="scrollTo(item.id)"
            >
              {{ item.label }}
            </a>
          </li>
        </ul>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { i18n } from '../../../src/i18n'

export interface TocItem {
  id: string
  label: string
  depth?: 1 | 2 | 3
}

const depthClass: Record<1 | 2 | 3, string> = {
  1: '',
  2: 'pl-5',
  3: 'pl-8'
}

export interface TocResource {
  label: string
  code?: string
}

const props = defineProps<{ items: TocItem[]; resources: TocResource[] }>()

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const activeId = ref('')

function updateActive(): void {
  if (!props.items.length) return
  // 与吸顶头部留出的间距对应，越过该线的最后一个标题即当前章节
  const threshold = 120
  let current = ''
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= threshold) current = item.id
  }
  const doc = document.documentElement
  if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
    current = props.items[props.items.length - 1].id
  }
  activeId.value = current || props.items[0].id
}

onMounted(() => {
  updateActive()
  window.addEventListener('scroll', updateActive, { passive: true })
  window.addEventListener('resize', updateActive, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateActive)
  window.removeEventListener('resize', updateActive)
})

watch(
  () => props.items,
  () => updateActive(),
  { deep: true }
)

function scrollTo(id: string): void {
  activeId.value = id
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>
