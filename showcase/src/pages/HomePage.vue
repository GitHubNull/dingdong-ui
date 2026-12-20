<template>
  <div class="mx-auto max-w-6xl">
    <section
      class="rounded-3xl border border-gray-200 bg-gradient-to-br from-white via-blue-50/60 to-white px-6 py-14 sm:px-12 sm:py-20"
    >
      <p class="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">
        {{ t('叮咚生态 · Vue 3 组件库', 'Dingdong ecosystem · Vue 3 UI library') }}
      </p>
      <h1 class="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl">
        {{ t('为安全测试工具打造的组件库', 'A component library built for security tooling') }}
      </h1>
      <p class="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
        {{
          t(
            'dingdong-ui 以源码形式发布：Vue 3 + TypeScript + Tailwind CSS，覆盖基础、表单、展示、数据、导航、反馈、布局与图标八大分包，中英双语与无障碍属性开箱可用。',
            'Source-distributed Vue 3 + TypeScript + Tailwind CSS components across basic, form, display, data, navigation, feedback, layout and icon packages, with i18n and accessibility built in.'
          )
        }}
      </p>
      <div class="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="#/components"
          class="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-700"
        >
          {{ t('浏览全部组件', 'Browse components') }}
        </a>
        <a
          href="#/datatable"
          class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:text-gray-900"
        >
          {{ t('查看数据表格示例', 'Open DataTable demo') }}
        </a>
      </div>
      <dl class="mt-12 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
        <div v-for="stat in stats" :key="stat.label">
          <dt class="text-xs font-medium uppercase tracking-wide text-gray-400">{{ stat.label }}</dt>
          <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ stat.value }}</dd>
        </div>
      </dl>
    </section>

    <section class="mt-14">
      <h2 class="mb-5 text-2xl font-semibold tracking-tight text-gray-900">
        {{ t('为什么用 dingdong-ui', 'Why dingdong-ui') }}
      </h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="feature in features" :key="feature.title" class="rounded-2xl border border-gray-200 bg-white p-5">
          <component :is="feature.icon" size="22" class="text-blue-600" />
          <p class="mt-3 font-semibold text-gray-900">{{ feature.title }}</p>
          <p class="mt-1.5 text-sm leading-6 text-gray-500">{{ feature.description }}</p>
        </div>
      </div>
    </section>

    <section class="mt-14">
      <div class="mb-5 flex items-baseline justify-between">
        <h2 class="text-2xl font-semibold tracking-tight text-gray-900">
          {{ t('常用组件', 'Popular components') }}
        </h2>
        <a href="#/components" class="text-sm text-blue-600 hover:text-blue-700">
          {{ t('查看全部 →', 'View all →') }}
        </a>
      </div>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <a
          v-for="item in featured"
          :key="item.route"
          :href="`#/${item.route}`"
          class="group rounded-2xl border border-gray-200 bg-white p-2 transition-colors hover:border-blue-300"
        >
          <ComponentThumb :kind="item.thumb" />
          <div class="px-2 pb-1 pt-3">
            <p class="font-semibold text-gray-900">{{ item.name }}</p>
            <p class="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500">{{ item.intro }}</p>
          </div>
        </a>
      </div>
    </section>

    <footer class="mt-16 border-t border-gray-200 pt-6 text-sm text-gray-500">
      <p>
        {{ t('MIT 许可 · 源码发布 · 文档入口：', 'MIT licensed · Source distributed · Docs: ') }}
        <code class="rounded bg-gray-100 px-1">doc/README.md</code>
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DdCode, DdDatabase, DdWindow } from '../../../src/components/ui/icon/ddCompatIcons'
import { RiTranslate2 } from '@remixicon/vue'
import { i18n } from '../../../src/i18n'
import { catalogComponents, findCatalog } from '../registry'
import ComponentThumb from '../components/ComponentThumb.vue'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const stats = computed(() => [
  { label: t('组件', 'Components'), value: catalogComponents.length },
  { label: t('分类', 'Categories'), value: new Set(catalogComponents.map((c) => c.category)).size },
  { label: t('语言', 'Locales'), value: 2 },
  { label: t('许可', 'License'), value: 'MIT' }
])

const features = computed(() => [
  {
    icon: DdCode,
    title: t('源码发布', 'Source distributed'),
    description: t('npm 直接分发 src 源码，可读可改，不受构建产物限制。', 'Raw source ships in npm — readable, editable, no build artifacts.')
  },
  {
    icon: DdWindow,
    title: t('Vue 3 + TypeScript', 'Vue 3 + TypeScript'),
    description: t('组合式 API 与完整类型，受控 v-model 贯穿所有交互组件。', 'Composition API with full types and controlled v-models.')
  },
  {
    icon: DdDatabase,
    title: t('Tailwind + BEM', 'Tailwind + BEM'),
    description: t('Tailwind 预设 + g-BEM 类名，样式作用域清晰，易于覆盖。', 'Tailwind preset with g-BEM class names for predictable overrides.')
  },
  {
    icon: RiTranslate2,
    title: t('双语与无障碍', 'i18n & a11y'),
    description: t('中英文案内置，ARIA 属性随组件渲染，测试基线全覆盖。', 'Built-in zh/en copy, ARIA attributes, and a tested baseline.')
  }
])

const featured = computed(() =>
  ['datatable', 'treetable', 'inputtags', 'speeddial']
    .map((route) => findCatalog(route))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
)
</script>
