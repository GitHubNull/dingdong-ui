<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h3 class="text-sm font-semibold text-gray-900">{{ t('多开模式', 'Multi-open mode') }}</h3>
      <p class="text-xs leading-5 text-gray-500">
        {{
          t(
            '非手风琴模式下可同时展开多项；第 1 项使用 content-0 插槽渲染自定义内容，第 3 项被禁用。',
            'Without accordion mode multiple items stay open; item 1 uses the content-0 slot and item 3 is disabled.'
          )
        }}
      </p>
      <GAccordion
        v-model="multiKeys"
        :items="guides"
        expand-icon="before:not-italic before:content-['▸']"
        collapse-icon="before:not-italic before:content-['▾']"
        @change="onChange"
      >
        <template #content-0="{ item }">
          <div class="space-y-2">
            <p>
              {{
                t(
                  '该正文来自 content-0 插槽，而不是 item.content。',
                  'This body comes from the content-0 slot instead of item.content.'
                )
              }}
            </p>
            <div class="flex flex-wrap gap-2">
              <span v-for="tag in stack" :key="tag" class="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                {{ tag }}
              </span>
            </div>
            <p class="text-xs text-gray-500">
              {{ t('插槽作用域提供 item 与 index：', 'The slot scope provides item and index:') }}
              {{ item.key }}, 0
            </p>
          </div>
        </template>
      </GAccordion>
      <p class="text-xs text-gray-500">
        {{ t('change 事件最近一次结果', 'Latest change event') }}：{{ lastChangeText }}
      </p>
    </section>

    <section class="space-y-3">
      <h3 class="text-sm font-semibold text-gray-900">{{ t('手风琴模式（受控）', 'Accordion mode (controlled)') }}</h3>
      <p class="text-xs leading-5 text-gray-500">
        {{
          t(
            'accordion 模式下同时只能展开一项；v-model 绑定 modelValue，按钮可直接控制展开项。',
            'With accordion mode only one item stays open; v-model binds modelValue and the buttons control it directly.'
          )
        }}
      </p>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
          @click="accordionKeys = []"
        >
          {{ t('全部收起', 'Collapse all') }}
        </button>
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
          @click="accordionKeys = ['install']"
        >
          {{ t('展开「安装」', 'Open Install') }}
        </button>
      </div>
      <GAccordion
        v-model="accordionKeys"
        :items="chapters"
        accordion
        size="small"
        expand-icon="before:not-italic before:content-['▸']"
        collapse-icon="before:not-italic before:content-['▾']"
        @change="onChange"
      />
      <p class="text-xs text-gray-500">{{ t('当前展开', 'Open now') }}：{{ activeTitles }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GAccordion, type AccordionItem } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const stack = ['Vue', 'TypeScript', 'Tailwind']

const multiKeys = ref<(string | number)[]>(['intro'])
const accordionKeys = ref<(string | number)[]>(['install'])
const lastChange = ref<(string | number)[] | null>(null)

const guides = computed<AccordionItem[]>(() => [
  {
    key: 'intro',
    title: t('快速开始', 'Quick start'),
    extra: t('约 5 分钟', '~5 min'),
    content: t('该段正文会被 content-0 插槽覆盖。', 'This content is replaced by the content-0 slot.')
  },
  {
    key: 'usage',
    title: t('核心属性', 'Core props'),
    extra: 'items',
    content: t(
      'items 提供标题与内容；bordered 控制边框，size 支持 small / medium / large，item.disabled 阻止展开。',
      'items supplies titles and content; bordered toggles borders, size accepts small / medium / large, and item.disabled blocks toggling.'
    )
  },
  {
    key: 'locked',
    title: t('禁用项', 'Disabled item'),
    extra: 'disabled',
    content: t('该项设置了 disabled，点击不会展开。', 'This item is disabled and cannot be opened.'),
    disabled: true
  }
])

const chapters = computed<AccordionItem[]>(() => [
  {
    key: 'install',
    title: t('安装', 'Install'),
    content: t('安装依赖并引入组件。', 'Install dependencies and import the component.')
  },
  {
    key: 'configure',
    title: t('配置', 'Configure'),
    content: t('按需设置 items 与展开状态。', 'Set items and open state as needed.')
  },
  {
    key: 'release',
    title: t('发布', 'Release'),
    content: t('构建并发布应用。', 'Build and release the app.')
  }
])

const allItems = computed(() => [...guides.value, ...chapters.value])
const separator = computed(() => (locale.value === 'zh-CN' ? '、' : ', '))

function titleOf(key: string | number): string {
  return allItems.value.find((item) => item.key === key)?.title ?? String(key)
}

const activeTitles = computed(() => {
  if (!accordionKeys.value.length) return t('无（全部收起）', 'None (all collapsed)')
  return accordionKeys.value.map(titleOf).join(separator.value)
})

const lastChangeText = computed(() => {
  if (!lastChange.value) return t('尚未触发', 'Not fired yet')
  if (!lastChange.value.length) return t('已全部收起', 'All collapsed')
  return lastChange.value.map(titleOf).join(separator.value)
})

function onChange(keys: (string | number)[]): void {
  lastChange.value = [...keys]
}
</script>
