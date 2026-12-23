<template>
  <div class="mx-auto w-full max-w-[110rem]">
    <div class="xl:grid xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-10">
      <article class="min-w-0">
        <nav class="mb-3 flex items-center gap-2 text-sm text-gray-500" :aria-label="t('面包屑', 'Breadcrumb')">
          <a href="#/components" class="hover:text-gray-900">{{ t('组件', 'Components') }}</a>
          <span class="text-gray-300">/</span>
          <span>{{ component.category }}</span>
        </nav>

        <h1 class="mb-3 text-4xl font-bold tracking-tight text-gray-900">{{ component.name }}</h1>
        <p class="mb-8 text-base leading-8 tracking-widest text-slate-700">{{ component.intro }}</p>

        <section id="usage" class="scroll-mt-24">
          <h2 class="mb-3 text-2xl font-semibold tracking-tight text-gray-900">
            {{ t('用法', 'Usage') }}
          </h2>
          <div class="space-y-3">
            <CodeBlock :code="`import { ${component.name} } from 'dingdong-ui'`" />
            <CodeBlock :code="`<${component.name} />`" />
          </div>
          <p class="mt-3 text-sm text-gray-500">
            {{
              t(
                '该组件已从包导出并可正常使用；完整交互演示正在补充，下方为组件 API 契约。',
                'This component is exported and usable. Its interactive demo is being added; the API contract is below.'
              )
            }}
            <a href="#/components" class="ml-1 text-blue-600 hover:text-blue-700">{{ t('返回组件概览', 'Back to overview') }}</a>
          </p>
        </section>

        <section v-if="apiMarkdown" id="api" class="mt-12 scroll-mt-24">
          <h2 class="mb-4 text-2xl font-semibold tracking-tight text-gray-900">
            {{ t('API 参考', 'API reference') }}
          </h2>
          <ApiReference :markdown="apiMarkdown" />
        </section>

        <footer class="mt-14 border-t border-gray-200 pt-4 text-sm text-gray-500">
          <p>
            {{ t('API 参考', 'API reference') }}：<code class="rounded bg-gray-100 px-1">doc/参考/{{ referencePage }}</code>
          </p>
        </footer>
      </article>

      <PageToc :items="tocItems" :resources="resources" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../src/i18n'
import type { CatalogComponent } from '../registry'
import type { TocItem, TocResource } from '../components/PageToc.vue'
import { componentApiSection } from '../registry/apiDocs'
import ApiReference from '../components/ApiReference.vue'
import CodeBlock from '../components/CodeBlock.vue'
import PageToc from '../components/PageToc.vue'

const props = defineProps<{ component: CatalogComponent }>()

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const referencePages: Record<string, string> = {
  基础: '基础.md',
  表单: '表单.md',
  展示: '展示.md',
  数据: '数据表格.md',
  导航: '导航.md',
  反馈: '反馈.md',
  布局: '布局.md',
  图标: '图标.md'
}

const referencePage = computed(() => referencePages[props.component.category] ?? 'README.md')
const apiMarkdown = computed(() => componentApiSection(props.component.name))

const tocItems = computed<TocItem[]>(() => {
  const items: TocItem[] = [{ id: 'usage', label: t('用法', 'Usage') }]
  if (apiMarkdown.value) items.push({ id: 'api', label: 'API' })
  return items
})

const resources = computed<TocResource[]>(() => [
  { label: t('API 参考', 'API reference'), code: `doc/参考/${referencePage.value}` }
])
</script>
