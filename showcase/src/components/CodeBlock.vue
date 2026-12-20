<template>
  <div
    class="codeblock"
    :class="[variant === 'flush' ? 'codeblock--flush' : '', copyable ? '' : 'codeblock--no-copy']"
  >
    <button
      v-if="copyable"
      type="button"
      class="codeblock__copy"
      :title="copied ? t('已复制', 'Copied') : t('复制代码', 'Copy code')"
      :aria-label="copied ? t('已复制', 'Copied') : t('复制代码', 'Copy code')"
      @click="copy"
    >
      <DdCheck v-if="copied" size="16" class="text-green-600" />
      <DdCopy v-else size="16" />
    </button>
    <pre :style="cappedStyle"><code><span v-for="(line, i) in lines" :key="i" class="codeblock__line"><span class="codeblock__lineno">{{ i + 1 }}</span><span class="codeblock__code"><span v-for="(token, j) in line" :key="j" :class="token.cls">{{ token.text }}</span></span></span></code></pre>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdCheck, DdCopy } from '../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../src/i18n'

const props = withDefaults(
  defineProps<{ code: string; variant?: 'default' | 'flush'; copyable?: boolean; maxHeight?: string }>(),
  {
    variant: 'default',
    copyable: true,
    maxHeight: undefined
  }
)

const cappedStyle = computed(() =>
  props.maxHeight ? { maxHeight: props.maxHeight, overflowY: 'auto' as const } : undefined
)

interface Token {
  text: string
  cls?: string
}

const TOKEN_RE =
  /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|const|let|function|return|new|true|false|null)\b|\b(\d+(?:\.\d+)?)\b/g

const CLASSES = ['text-gray-400 italic', 'text-emerald-700', 'text-orange-600', 'text-sky-600']

function tokenizeLine(line: string): Token[] {
  const result: Token[] = []
  let last = 0
  for (const match of line.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0
    if (index > last) result.push({ text: line.slice(last, index) })
    const groupIndex = match.slice(1).findIndex((g) => g !== undefined)
    result.push({ text: match[0], cls: CLASSES[groupIndex] })
    last = index + match[0].length
  }
  if (last < line.length) result.push({ text: line.slice(last) })
  return result.length ? result : [{ text: '\u200b' }]
}

const lines = computed<Token[][]>(() => props.code.split('\n').map(tokenizeLine))

const copied = ref(false)
const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    // 剪贴板不可用时静默失败（非安全上下文等）
  }
}
</script>

<style scoped>
.codeblock {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--g-gray-200, #e5e7eb);
  border-radius: 0.75rem;
  background: var(--g-gray-50, #f9fafb);
}

.codeblock--flush {
  border: 0;
  border-top: 1px solid var(--g-gray-200, #e5e7eb);
  border-radius: 0;
}

.codeblock--no-copy pre {
  padding-right: 0.75rem;
}

.codeblock pre {
  overflow-x: auto;
  padding: 0.875rem 2.75rem 0.875rem 0.75rem;
  font-family: var(--g-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: 13px;
  line-height: 1.6;
  color: var(--g-gray-800, #1f2937);
}

.codeblock__line {
  display: flex;
  min-height: 1.6em;
}

.codeblock__lineno {
  flex: none;
  width: 2rem;
  padding-right: 0.875rem;
  text-align: right;
  color: var(--g-gray-300, #d1d5db);
  user-select: none;
}

.codeblock__code {
  flex: 1 0 auto;
  white-space: pre;
}

.codeblock__copy {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  border-radius: 0.375rem;
  padding: 0.375rem;
  color: var(--g-gray-400, #9ca3af);
  transition: background-color 0.15s, color 0.15s;
}

.codeblock__copy:hover {
  background: var(--g-gray-100, #f3f4f6);
  color: var(--g-gray-600, #4b5563);
}
</style>
