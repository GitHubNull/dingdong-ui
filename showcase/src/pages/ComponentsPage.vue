<template>
  <div class="mx-auto max-w-6xl">
    <header class="mb-12 pt-6 text-center">
      <h1 class="mb-4 text-5xl font-semibold tracking-tight text-gray-900">{{ t('组件', 'Components') }}</h1>
      <p class="mx-auto mb-8 max-w-2xl text-lg leading-8 text-gray-500">
        {{
          t(
            `浏览 ${catalogComponents.length} 个组件，覆盖 ${categoryCount} 个分类，从表单控件到数据表格一应俱全。`,
            `Browse ${catalogComponents.length} components across ${categoryCount} categories, from form controls to data tables.`
          )
        }}
      </p>
      <div class="relative mx-auto max-w-md">
        <DdSearch size="18" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          :placeholder="t('搜索组件…', 'Search components…')"
          :aria-label="t('搜索组件', 'Search components')"
          class="w-full rounded-2xl border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          v-if="query"
          type="button"
          class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          :title="t('清除搜索', 'Clear search')"
          :aria-label="t('清除搜索', 'Clear search')"
          @click="clearQuery"
        >
          <DdClose size="16" />
        </button>
      </div>
      <p v-if="isFiltering" class="mt-4 text-sm text-gray-500">
        {{ t(`找到 ${matchedCount} 个组件`, `${matchedCount} components found`) }}
      </p>
    </header>

    <section v-for="group in groups" :key="group.category" class="mb-12">
      <h2 class="mb-4 flex items-baseline gap-3 text-2xl font-semibold tracking-tight text-gray-900">
        {{ group.category }}
        <span class="text-lg font-normal text-gray-400">{{ group.items.length }}</span>
      </h2>
      <div class="rounded-3xl border border-gray-200 bg-white p-3 sm:p-4">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <a
            v-for="item in group.items"
            :key="item.route"
            :href="`#/${item.route}`"
            class="group rounded-2xl border border-gray-200 p-2 transition-colors hover:border-blue-300"
          >
            <ComponentThumb :kind="item.thumb" />
            <div class="px-2 pb-1 pt-3">
              <p class="flex items-center gap-2 font-semibold text-gray-900">
                {{ item.name }}
                <span
                  v-if="!item.entry"
                  class="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-400"
                >
                  {{ t('文档', 'Docs') }}
                </span>
              </p>
              <p class="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500">{{ item.intro }}</p>
            </div>
          </a>
        </div>
      </div>
    </section>

    <p v-if="isFiltering && !groups.length" class="py-24 text-center text-gray-500">
      {{ t('没有匹配的组件，换个关键词试试。', 'No components match your search.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdClose, DdSearch } from '../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../src/i18n'
import { catalogComponents, catalogGroups } from '../registry'
import ComponentThumb from '../components/ComponentThumb.vue'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const query = ref('')
const searchInput = ref<HTMLInputElement>()
const categoryCount = catalogGroups().length

const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return catalogGroups()
  return catalogGroups()
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.route.includes(q) ||
          item.intro.toLowerCase().includes(q)
      )
    }))
    .filter((group) => group.items.length > 0)
})

const matchedCount = computed(() => groups.value.reduce((count, group) => count + group.items.length, 0))
const isFiltering = computed(() => query.value.trim().length > 0)

function clearQuery(): void {
  query.value = ''
  searchInput.value?.focus()
}
</script>
