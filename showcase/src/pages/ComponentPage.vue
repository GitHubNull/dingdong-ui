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
        <p class="mb-8 text-base leading-8 tracking-widest text-slate-700">{{ entry.intro }}</p>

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
          <div class="mb-0 mt-12 flex flex-wrap items-end gap-3">
            <h2 id="examples" class="scroll-mt-24 text-2xl font-semibold tracking-tight text-gray-900">
              {{ t('示例', 'Examples') }}
            </h2>
            <div class="relative ml-auto w-full sm:w-64">
              <DdSearch class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size="14" />
              <input
                v-model="filterQuery"
                type="search"
                class="w-full rounded-md border border-gray-200 bg-white py-1.5 pl-8 pr-16 text-[13px] text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-300"
                :placeholder="t('过滤本页特性…', 'Filter features…')"
                :aria-label="t('过滤本页特性', 'Filter features on this page')"
              />
              <span class="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] tabular-nums text-gray-400">
                {{ filteredExamples.length }}/{{ entry.examples.length }}
              </span>
            </div>
          </div>
          <p v-if="filterQuery.trim() && !filteredExamples.length" class="mt-8 text-sm text-gray-400">
            {{ t('无匹配的特性节', 'No matching feature sections') }}
          </p>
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
import { computed, defineAsyncComponent, ref, watchEffect } from 'vue'
import { DdSearch } from '../../../src/components/ui/icon/ddCompatIcons'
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

const filterQuery = ref('')

// 页内过滤：标题 + 关键词 + 描述子串匹配（大小写不敏感）
const filteredExamples = computed<Array<{ example: ShowcaseExample; index: number }>>(() => {
  const q = filterQuery.value.trim().toLowerCase()
  const all = [...props.entry.examples.entries()].map(([index, example]) => ({ example, index }))
  if (!q) return all
  return all.filter(({ example }) => {
    const hay = `${example.title} ${(example.keywords ?? []).join(' ')} ${example.description ?? ''}`
      .replace(/[\\`]/g, '')
      .toLowerCase()
    return hay.includes(q)
  })
})

interface ExampleRun {
  group: string | null
  items: { example: ShowcaseExample; index: number }[]
}

// 连续同组示例合并为一个分组段；无组示例保持单段平铺（老页面 DOM 不变）
const exampleRuns = computed<ExampleRun[]>(() => {
  const runs: ExampleRun[] = []
  for (const { example, index } of filteredExamples.value) {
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
      for (const { example } of filteredExamples.value) {
        items.push({ id: slugify(example.title), label: example.title, depth: 2 })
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
