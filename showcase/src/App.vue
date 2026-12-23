<template>
  <div class="min-h-screen bg-gray-50 text-gray-900">
    <header
      class="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-gray-200 bg-white/95 px-4 backdrop-blur"
    >
      <button
        v-if="isDetailRoute"
        type="button"
        class="rounded p-1.5 text-gray-600 hover:bg-gray-100 md:hidden"
        :aria-label="t(drawerOpen ? '关闭导航' : '打开导航', drawerOpen ? 'Close navigation' : 'Open navigation')"
        :aria-expanded="drawerOpen"
        @click="drawerOpen = !drawerOpen"
      >
        <DdClose v-if="drawerOpen" size="20" />
        <RiMenuLine v-else size="20" />
      </button>
      <a href="#/" class="text-base font-semibold">dingdong-ui</a>
      <nav class="ml-3 flex items-center gap-1 text-sm">
        <a
          href="#/"
          class="rounded px-2 py-1 transition-colors"
          :class="route.path === '/' ? 'text-gray-900' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'"
        >
          {{ t('首页', 'Home') }}
        </a>
        <a
          href="#/components"
          class="rounded px-2 py-1 transition-colors"
          :class="
            route.path === '/components' ? 'text-gray-900' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
          "
        >
          {{ t('组件', 'Components') }}
        </a>
      </nav>
      <button
        type="button"
        class="ml-auto rounded border border-purple-300 bg-purple-50 px-3 py-1 text-sm text-purple-700 hover:bg-purple-100"
        @click="toggleLocale"
      >
        {{ locale === 'zh-CN' ? 'English' : '中文' }}
      </button>
    </header>

    <div
      v-if="isDetailRoute && drawerOpen"
      class="fixed inset-0 z-30 bg-black/30 md:hidden"
      aria-hidden="true"
      @click="drawerOpen = false"
    ></div>

    <aside
      v-if="isDetailRoute"
      class="fixed bottom-0 left-0 top-14 z-30 w-60 overflow-y-auto border-r border-gray-200 bg-white transition-transform duration-200 md:translate-x-0"
      :class="drawerOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <nav class="px-3 py-4">
        <GlobalSearch class="mb-3" @navigated="drawerOpen = false" />
        <a
          href="#/components"
          class="mb-4 block rounded px-3 py-1.5 text-sm"
          :class="
            route.path === '/components'
              ? 'bg-gray-100 font-medium text-gray-900'
              : 'text-gray-600 hover:bg-gray-50'
          "
          @click="drawerOpen = false"
        >
          {{ t('组件概览', 'Component overview') }}
        </a>
        <div v-for="group in groups" :key="group.category" class="mb-5">
          <p class="mb-1 px-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
            {{ group.category }}
          </p>
          <a
            v-for="item in group.items"
            :key="item.route"
            :href="`#/${item.route}`"
            class="block rounded px-3 py-1.5 text-sm"
            :class="
              route.path === `/${item.route}`
                ? 'bg-gray-100 font-medium text-gray-900'
                : 'text-gray-600 hover:bg-gray-50'
            "
            @click="drawerOpen = false"
          >
            {{ item.name }}
          </a>
        </div>
      </nav>
    </aside>

    <main class="px-4 pb-16 pt-20 sm:px-6" :class="isDetailRoute ? 'md:ml-60 md:px-10' : 'md:px-10'">
      <HomePage v-if="route.path === '/'" />
      <ComponentsPage v-else-if="route.path === '/components'" />
      <ComponentPage v-else-if="currentEntry" :key="currentEntry.route" :entry="currentEntry" />
      <OverviewPage v-else-if="catalogItem" :key="catalogItem.route" :component="catalogItem" />
      <div v-else class="text-gray-500">
        <h1 class="mb-2 text-xl font-semibold">404</h1>
        <p>{{ t('未找到该组件页。', 'Page not found.') }}</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { DdClose } from '../../src/components/ui/icon/ddCompatIcons'
import { RiMenuLine } from '@remixicon/vue'
import { i18n } from '../../src/i18n'
import { initRouter, route } from './router'
import { catalogGroups, findCatalog, findEntry } from './registry'
import GlobalSearch from './components/GlobalSearch.vue'
import HomePage from './pages/HomePage.vue'
import ComponentsPage from './pages/ComponentsPage.vue'
import ComponentPage from './pages/ComponentPage.vue'
import OverviewPage from './pages/OverviewPage.vue'

const drawerOpen = ref(false)
const locale = computed(() => i18n.global.locale.value)
const groups = computed(() => catalogGroups())
const currentEntry = computed(() => findEntry(route.path.replace(/^\//, '')))
const catalogItem = computed(() => findCatalog(route.path.replace(/^\//, '')))
// 与官方一致：只有组件详情页显示左侧组件列表，首页/概览页保持全宽
const isDetailRoute = computed(() => !!(currentEntry.value || catalogItem.value))

watch(
  () => route.path,
  () => (drawerOpen.value = false)
)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

function toggleLocale(): void {
  i18n.global.locale.value = locale.value === 'zh-CN' ? 'en-US' : 'zh-CN'
}

initRouter(() => {
  document.getElementById('app')?.scrollTo(0, 0)
  window.scrollTo(0, 0)
})
</script>
