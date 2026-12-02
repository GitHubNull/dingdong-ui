<template>
  <aside class="hidden xl:block">
    <div
      ref="wrapperRef"
      class="toc-scroll sticky top-24 max-h-[calc(100vh-7.5rem)] space-y-8 overflow-y-auto text-sm"
    >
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
        <ul class="space-y-1.5 border-l border-gray-200 pr-1">
          <li v-for="item in items" :key="item.id">
            <a
              href="javascript:void(0)"
              :data-toc-id="item.id"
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
const wrapperRef = ref<HTMLElement | null>(null)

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
  keepActiveVisible(activeId.value)
}

// 长目录在固定区域内自身滚动：激活项滚出可视区时跟滚回来，保证高亮标签始终可见
function keepActiveVisible(id: string): void {
  const container = wrapperRef.value
  if (!container) return
  const link = container.querySelector<HTMLElement>(`[data-toc-id="${id}"]`)
  if (!link) return
  const c = container.getBoundingClientRect()
  const l = link.getBoundingClientRect()
  const pad = 12
  if (l.top < c.top + pad) container.scrollTop += l.top - c.top - pad
  else if (l.bottom > c.bottom - pad) container.scrollTop += l.bottom - c.bottom + pad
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
  { deep: true, flush: 'post' }
)

function scrollTo(id: string): void {
  activeId.value = id
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<style scoped>
/* 目录只在超出视口时自身滚动；滚动条隐藏，避免与页面滚动条形成双滚动观感 */
.toc-scroll {
  scrollbar-width: none;
}
.toc-scroll::-webkit-scrollbar {
  display: none;
}
</style>
