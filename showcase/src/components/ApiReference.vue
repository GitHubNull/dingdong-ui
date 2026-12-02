<template>
  <div class="api-reference">
    <template v-for="(block, i) in blocks" :key="i">
      <h4 v-if="block.kind === 'h' && block.level === 3" class="mb-2 mt-8 text-lg font-semibold text-gray-900">
        {{ block.text }}
      </h4>
      <h5 v-else-if="block.kind === 'h'" class="mb-2 mt-6 text-[15px] font-semibold text-gray-900">
        {{ block.text }}
      </h5>

      <div v-else-if="block.kind === 'table'" class="my-3 overflow-x-auto rounded-xl border border-gray-200">
        <table class="w-full border-collapse text-left">
          <thead class="bg-gray-50">
            <tr>
              <th
                v-for="(cell, c) in block.head"
                :key="c"
                class="whitespace-nowrap px-3 py-2 text-xs font-medium uppercase tracking-wide text-gray-500"
              >
                <InlineText :tokens="cell" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r) in block.rows" :key="r" class="border-t border-gray-100">
              <td v-for="(cell, c) in row" :key="c" class="break-words px-3 py-2 align-top text-[13px] leading-5 text-gray-600">
                <InlineText :tokens="cell" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul v-else-if="block.kind === 'list'" class="my-3 list-disc space-y-1.5 break-words pl-5 text-sm leading-6 text-gray-600">
        <li v-for="(item, j) in block.items" :key="j"><InlineText :tokens="item" /></li>
      </ul>

      <blockquote
        v-else-if="block.kind === 'quote'"
        class="my-3 break-words border-l-2 border-gray-200 pl-3 text-sm leading-6 text-gray-500"
      >
        <InlineText :tokens="block.tokens" />
      </blockquote>

      <pre
        v-else-if="block.kind === 'code'"
        class="my-3 overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-[13px] leading-6 text-gray-800"
      ><code>{{ block.text }}</code></pre>

      <p v-else class="my-2.5 break-words text-sm leading-6 text-gray-600"><InlineText :tokens="block.tokens" /></p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'
import type { PropType } from 'vue'

interface InlineToken {
  text: string
  code?: boolean
  strong?: boolean
  href?: string
}

type Block =
  | { kind: 'h'; level: 3 | 4; text: string }
  | { kind: 'p'; tokens: InlineToken[] }
  | { kind: 'list'; items: InlineToken[][] }
  | { kind: 'table'; head: InlineToken[][]; rows: InlineToken[][][] }
  | { kind: 'code'; text: string }
  | { kind: 'quote'; tokens: InlineToken[] }

const props = defineProps<{ markdown: string }>()

const INLINE_RE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g

function parseInline(raw: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let last = 0
  INLINE_RE.lastIndex = 0
  for (let match = INLINE_RE.exec(raw); match; match = INLINE_RE.exec(raw)) {
    if (match.index > last) tokens.push({ text: raw.slice(last, match.index) })
    if (match[1] !== undefined) tokens.push({ text: match[1], code: true })
    else if (match[2] !== undefined) tokens.push({ text: match[2], strong: true })
    else tokens.push({ text: match[3], href: match[4] })
    last = match.index + match[0].length
  }
  if (last < raw.length) tokens.push({ text: raw.slice(last) })
  return tokens
}

function splitRow(line: string): string[] {
  let row = line.trim()
  if (row.startsWith('|')) row = row.slice(1)
  if (row.endsWith('|')) row = row.slice(0, -1)
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, '|'))
}

const SEPARATOR = /^:?-{2,}:?$/

function parse(markdown: string): Block[] {
  const lines = markdown.split('\n')
  const blocks: Block[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed || trimmed === '---') {
      i += 1
      continue
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ kind: 'h', level: 3, text: trimmed.slice(4) })
      i += 1
      continue
    }
    if (trimmed.startsWith('#### ')) {
      blocks.push({ kind: 'h', level: 4, text: trimmed.slice(5) })
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const code: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push({ kind: 'code', text: code.join('\n') })
      continue
    }

    if (trimmed.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]))
        i += 1
      }
      const head = rows[0] ?? []
      let body = rows.slice(1)
      if (body.length && body[0].every((cell) => SEPARATOR.test(cell))) body = body.slice(1)
      blocks.push({
        kind: 'table',
        head: head.map(parseInline),
        rows: body.map((row) => row.map(parseInline))
      })
      continue
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = []
      while (i < lines.length) {
        const current = lines[i]
        const currentTrimmed = current.trim()
        if (currentTrimmed.startsWith('- ') || currentTrimmed.startsWith('* ')) {
          items.push(currentTrimmed.slice(2))
        } else if (currentTrimmed && /^\s+/.test(current) && items.length) {
          items[items.length - 1] += ` ${currentTrimmed}`
        } else {
          break
        }
        i += 1
      }
      blocks.push({ kind: 'list', items: items.map(parseInline) })
      continue
    }

    if (trimmed.startsWith('>')) {
      const quote: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      blocks.push({ kind: 'quote', tokens: parseInline(quote.join(' ')) })
      continue
    }

    const paragraph: string[] = []
    while (i < lines.length) {
      const currentTrimmed = lines[i].trim()
      if (!currentTrimmed || currentTrimmed === '---') break
      if (/^(#{3,4} |\||```|> |- |\* )/.test(currentTrimmed)) break
      paragraph.push(currentTrimmed)
      i += 1
    }
    if (paragraph.length) blocks.push({ kind: 'p', tokens: parseInline(paragraph.join(' ')) })
    else i += 1
  }
  return blocks
}

const blocks = computed(() => parse(props.markdown))

const InlineText = defineComponent({
  props: { tokens: { type: Array as PropType<InlineToken[]>, required: true } },
  setup(tokenProps) {
    return () =>
      tokenProps.tokens.map((token) =>
        token.code
          ? h('code', { class: 'rounded bg-gray-100 px-1 py-0.5 font-mono text-[12px] text-gray-800' }, token.text)
          : token.strong
            ? h('strong', { class: 'font-semibold text-gray-800' }, token.text)
            : token.href
              ? h('a', { href: token.href, class: 'text-blue-600 hover:text-blue-700' }, token.text)
              : h('span', token.text)
      )
  }
})
</script>
