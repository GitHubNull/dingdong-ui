<template>
  <div class="mx-auto w-full max-w-[110rem]">
    <div class="xl:grid xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-10">
      <article class="min-w-0">
        <nav class="mb-3 flex items-center gap-2 text-sm text-gray-500" :aria-label="t('面包屑', 'Breadcrumb')">
          <a href="#/components" class="hover:text-gray-900">{{ t('组件', 'Components') }}</a>
          <span class="text-gray-300">/</span>
          <span>{{ entry.name }}</span>
        </nav>

        <h1 class="mb-3 text-3xl font-bold tracking-tight text-gray-900">{{ entry.name }}</h1>
        <p class="mb-8 max-w-3xl text-base leading-7 text-gray-600">{{ entry.intro }}</p>

        <div v-if="previewDemo" class="mb-10">
          <div class="relative overflow-x-auto rounded-2xl border border-gray-200 bg-white">
            <div class="p-6 pb-9">
              <Suspense>
                <component :is="previewDemo" />
                <template #fallback>
                  <p class="text-sm text-gray-400">{{ t('加载中…', 'Loading…') }}</p>
                </template>
              </Suspense>
            </div>
            <span
              class="pointer-events-none absolute bottom-3 left-3 rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gray-500"
            >
              {{ t('预览', 'Preview') }}
            </span>
          </div>
        </div>

        <section v-if="entry.importCode" id="usage" class="scroll-mt-24">
          <h2 class="mb-3 text-2xl font-semibold tracking-tight text-gray-900">
            {{ t('用法', 'Usage') }}
          </h2>
          <div class="space-y-3">
            <CodeBlock :code="entry.importCode" />
            <CodeBlock :code="usageCode" />
          </div>
        </section>

        <section v-if="entry.examples.length">
          <h2 id="examples" class="mb-0 mt-12 scroll-mt-24 text-2xl font-semibold tracking-tight text-gray-900">
            {{ t('示例', 'Examples') }}
          </h2>
          <template v-for="(run, runIndex) in exampleRuns" :key="`run-${runIndex}`">
            <h3
              v-if="run.group"
              :id="slugify(run.group)"
              class="mb-0 mt-12 scroll-mt-24 text-xl font-semibold tracking-tight text-gray-900"
            >
              {{ run.group }}
            </h3>
            <ExampleSection
              v-for="item in run.items"
              :key="`${item.index}-${item.example.title}`"
              :example="item.example"
              :group="item.example.group"
              :heading-level="hasGroups ? 4 : 3"
            />
          </template>
        </section>

        <section v-if="apiMarkdown" id="api" class="mt-14 scroll-mt-24">
          <h2 class="mb-4 text-2xl font-semibold tracking-tight text-gray-900">
            {{ t('API 参考', 'API reference') }}
          </h2>
          <ApiReference :markdown="apiMarkdown" />
        </section>

        <footer class="mt-14 border-t border-gray-200 pt-4 text-sm text-gray-500">
          <p>
            {{ t('组件文档', 'Component doc') }}：<code class="rounded bg-gray-100 px-1">doc/组件/{{ entry.name }}.md</code>
            · {{ t('参考', 'Reference') }}：<code class="rounded bg-gray-100 px-1">doc/参考/</code>
            · {{ t('紧凑度（density）示例', 'Density examples') }}：<a href="#/density" class="text-blue-600 hover:underline">#/density</a>
          </p>
        </footer>
      </article>

      <PageToc :items="tocItems" :resources="resources" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, watchEffect } from 'vue'
import { i18n } from '../../../src/i18n'
import type { ShowcaseEntry, ShowcaseExample } from '../registry/types'
import type { TocItem, TocResource } from '../components/PageToc.vue'
import { componentApiSection } from '../registry/apiDocs'
import ApiReference from '../components/ApiReference.vue'
import CodeBlock from '../components/CodeBlock.vue'
import ExampleSection from '../components/ExampleSection.vue'
import PageToc from '../components/PageToc.vue'
import { exampleAnchorId, slugify } from '../utils/slug'

const props = defineProps<{ entry: ShowcaseEntry }>()

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const usageCode = computed(() => `<${props.entry.name} />`)
const apiMarkdown = computed(() => componentApiSection(props.entry.name))
const previewDemo = props.entry.examples[0]
  ? defineAsyncComponent(props.entry.examples[0].component)
  : null

const hasGroups = computed(() => props.entry.examples.some(example => !!example.group))

interface ExampleRun {
  group: string | null
  items: { example: ShowcaseExample; index: number }[]
}

// 连续同组示例合并为一个分组段；无组示例保持单段平铺（老页面 DOM 不变）
const exampleRuns = computed<ExampleRun[]>(() => {
  const runs: ExampleRun[] = []
  for (const [index, example] of props.entry.examples.entries()) {
    const group = example.group ?? null
    const last = runs[runs.length - 1]
    if (last && last.group === group) last.items.push({ example, index })
    else runs.push({ group, items: [{ example, index }] })
  }
  return runs
})

const tocItems = computed<TocItem[]>(() => {
  const items: TocItem[] = []
  if (props.entry.importCode) items.push({ id: 'usage', label: t('用法', 'Usage') })
  if (props.entry.examples.length) {
    items.push({ id: 'examples', label: t('示例', 'Examples') })
    if (hasGroups.value) {
      for (const run of exampleRuns.value) {
        if (run.group) items.push({ id: slugify(run.group), label: run.group, depth: 2 })
        for (const { example } of run.items) {
          items.push({ id: exampleAnchorId(example.group, example.title), label: example.title, depth: 3 })
        }
      }
    } else {
      for (const ex of props.entry.examples) {
        items.push({ id: slugify(ex.title), label: ex.title, depth: 2 })
      }
    }
  }
  if (apiMarkdown.value) items.push({ id: 'api', label: 'API' })
  return items
})

if (import.meta.env.DEV) {
  let warned = false
  watchEffect(() => {
    if (warned) return
    const seen = new Set<string>()
    for (const item of tocItems.value) {
      if (seen.has(item.id)) {
        console.warn(`[showcase] 重复的目录锚点：${item.id}（${props.entry.route}）`)
        warned = true
        break
      }
      seen.add(item.id)
    }
  })
}

const resources = computed<TocResource[]>(() => [
  { label: t('组件文档', 'Component doc'), code: `doc/组件/${props.entry.name}.md` },
  { label: t('API 参考', 'API reference'), code: 'doc/参考/' }
])
</script>
