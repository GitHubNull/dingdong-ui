<template>
  <section :id="slug" class="scroll-mt-24">
    <component
      :is="headingTag"
      class="group mb-7 flex items-center gap-2 font-semibold tracking-tight text-gray-900"
      :class="headingLevel === 4 ? 'mt-8 text-lg' : 'mt-10 text-xl'"
    >
      {{ example.title }}
      <a
        href="javascript:void(0)"
        class="text-gray-300 opacity-0 transition-opacity hover:text-blue-500 group-hover:opacity-100"
        :aria-label="`锚点：${example.title}`"
        @click="scrollToSelf"
        >#</a
      >
    </component>
    <div v-if="descriptionBlocks.length" class="desc-body">
      <template v-for="(block, blockIndex) in descriptionBlocks" :key="blockIndex">
        <p v-if="block.type === 'p'" class="break-words text-base leading-8 tracking-widest text-slate-700">
          <template v-for="(part, i) in inlineParts(block.items[0])" :key="i">
            <code
              v-if="part.code"
              class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
              >{{ part.text }}</code
            >
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
        <ul
          v-else
          class="desc-list ml-5 list-disc space-y-3.5 break-words text-base leading-8 tracking-widest text-slate-700"
        >
          <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
            <template v-for="(part, i) in inlineParts(item)" :key="i">
              <code
                v-if="part.code"
                class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
                >{{ part.text }}</code
              >
              <template v-else>{{ part.text }}</template>
            </template>
          </li>
        </ul>
      </template>
    </div>

    <div class="relative overflow-x-auto rounded-2xl border border-gray-200 bg-white">
      <div class="p-6">
        <Suspense>
          <component :is="demoComponent" />
          <template #fallback>
            <p class="text-sm text-gray-400">{{ t('加载中…', 'Loading…') }}</p>
          </template>
        </Suspense>
      </div>

      <div class="flex items-center gap-2 px-2.5 py-1.5">
        <span
          class="min-w-0 truncate rounded-md bg-gray-100 px-2 py-1 font-mono text-xs uppercase tracking-tight text-gray-400"
        >
          {{ example.title }}
        </span>
        <div class="flex flex-1 items-center justify-end gap-0.5">
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            :title="showCode ? t('收起代码', 'Hide code') : t('展开代码', 'Show code')"
            :aria-label="showCode ? t('收起代码', 'Hide code') : t('展开代码', 'Show code')"
            :aria-expanded="showCode"
            @click="toggleCode"
          >
            <DdClose v-if="showCode" size="18" />
            <DdCode v-else size="18" />
          </button>
          <button
            v-if="showCode"
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            :title="fullCode ? t('还原代码高度', 'Restore code height') : t('展开代码高度', 'Expand code height')"
            :aria-label="fullCode ? t('还原代码高度', 'Restore code height') : t('展开代码高度', 'Expand code height')"
            :aria-pressed="fullCode"
            @click="toggleFullCode"
          >
            <DdCollapseDiagonal v-if="fullCode" size="18" />
            <DdExpandDiagonal v-else size="18" />
          </button>
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            :title="t('复制代码', 'Copy code')"
            :aria-label="t('复制代码', 'Copy code')"
            @click="copyCode"
          >
            <DdCheck v-if="copied" size="18" class="text-green-600" />
            <DdCopy v-else size="18" />
          </button>
        </div>
      </div>

      <CodeBlock
        v-if="showCode"
        :code="codeText"
        variant="flush"
        :copyable="false"
        :max-height="fullCode ? '50rem' : '20rem'"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { DdCheck, DdClose, DdCode, DdCollapseDiagonal, DdCopy, DdExpandDiagonal } from '../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../src/i18n'
import type { ShowcaseExample } from '../registry/types'
import { exampleAnchorId } from '../utils/slug'
import CodeBlock from './CodeBlock.vue'

const props = withDefaults(
  defineProps<{ example: ShowcaseExample; group?: string; headingLevel?: 3 | 4 }>(),
  { group: undefined, headingLevel: 3 }
)

const headingTag = computed(() => (props.headingLevel === 4 ? 'h4' : 'h3'))

// 官方示例代码默认内联展开，可手动收起；高度开关对应官方 20rem ↔ 50rem
const showCode = ref(true)
const fullCode = ref(false)
const copied = ref(false)
const codeText = ref('')

const demoComponent = defineAsyncComponent(props.example.component)

onMounted(() => {
  if (showCode.value) void ensureCode()
})

const slug = computed(() => exampleAnchorId(props.group, props.example.title))

// 描述排版：空行分段、`- ` 开头连续行为项目符号列表
interface DescBlock {
  type: 'p' | 'ul'
  items: string[]
}

const descriptionBlocks = computed<DescBlock[]>(() => {
  const text = props.example.description ?? ''
  if (!text.trim()) return []
  const blocks: DescBlock[] = []
  let list: string[] | null = null
  const flushList = () => {
    if (list) {
      blocks.push({ type: 'ul', items: list })
      list = null
    }
  }
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      continue
    }
    const bullet = line.match(/^[-•]\s+(.*)$/)
    if (bullet) {
      list ??= []
      list.push(bullet[1])
      continue
    }
    flushList()
    blocks.push({ type: 'p', items: [line] })
  }
  flushList()
  return blocks
})

function inlineParts(text: string): Array<{ text: string; code: boolean }> {
  const parts: Array<{ text: string; code: boolean }> = []
  for (const [i, segment] of text.split(/`([^`]+)`/g).entries()) {
    if (i % 2 === 1) {
      parts.push({ text: segment, code: true })
      continue
    }
    // 描述中的代码片段（属性赋值 / 事件名）自动渲染为行内代码片
    for (const [j, piece] of segment.split(/([\w-]+="[^"]*"|@[a-z][\w-]*)/g).entries()) {
      if (piece) parts.push({ text: piece, code: j % 2 === 1 })
    }
  }
  return parts
}

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

async function ensureCode(): Promise<void> {
  if (!codeText.value) {
    codeText.value = (await props.example.code()).default
  }
}

async function toggleCode(): Promise<void> {
  await ensureCode()
  showCode.value = !showCode.value
}

function toggleFullCode(): void {
  fullCode.value = !fullCode.value
}

async function copyCode(): Promise<void> {
  await ensureCode()
  try {
    await navigator.clipboard.writeText(codeText.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    // 剪贴板不可用时静默失败（非安全上下文等）
  }
}

function scrollToSelf(): void {
  document.getElementById(slug.value)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<style scoped>
.desc-body > :not(:last-child) {
  margin-bottom: 21px;
}

.desc-body > :last-child {
  margin-bottom: 42px;
}

.desc-list > li::marker {
  font-size: 1.2em;
}
</style>
