<template>
  <div class="api-reference">
    <template v-for="(block, i) in blocks" :key="i">
      <h4 v-if="block.kind === 'h' && block.level === 3" class="mb-2 mt-8 text-lg font-semibold text-gray-900">
        <InlineText :tokens="block.tokens" />
      </h4>
      <h5 v-else-if="block.kind === 'h'" class="mb-2 mt-6 text-[15px] font-semibold text-gray-900">
        <InlineText :tokens="block.tokens" />
      </h5>

      <div v-else-if="block.kind === 'table'" class="my-3 overflow-x-auto rounded-xl border border-gray-200">
        <table class="w-full border-collapse text-left">
          <thead class="bg-gray-50">
            <tr>
              <th
                v-for="(cell, c) in block.head"
                :key="c"
                scope="col"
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

      <ListBlock v-else-if="block.kind === 'list'" :list="block" />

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
import { computed, defineComponent, h, type Component, type PropType } from 'vue'

interface InlineToken {
  text: string
  code?: boolean
  strong?: boolean
  href?: string
}

interface ListItem {
  tokens: InlineToken[]
  children: ListBlock[]
}

interface ListBlock {
  ordered: boolean
  start: number
  items: ListItem[]
}

type Block =
  | { kind: 'h'; level: 3 | 4; tokens: InlineToken[] }
  | { kind: 'p'; tokens: InlineToken[] }
  | ({ kind: 'list' } & ListBlock)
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
const ORDERED_RE = /^(\d+)[.)]\s+(.*)$/
const UNORDERED_RE = /^[-*]\s+(.*)$/

function listMarker(line: string): { ordered: boolean; number: number; content: string; indent: number } | null {
  const indent = line.length - line.trimStart().length
  const ordered = ORDERED_RE.exec(line.trim())
  if (ordered) return { ordered: true, number: Number(ordered[1]), content: ordered[2].trim(), indent }
  const unordered = UNORDERED_RE.exec(line.trim())
  if (unordered) return { ordered: false, number: 0, content: unordered[1].trim(), indent }
  return null
}

function parseList(lines: string[], startIndex: number, baseIndent: number): { list: ListBlock; nextIndex: number } {
  const first = listMarker(lines[startIndex])!
  const list: ListBlock = { ordered: first.ordered, start: first.number, items: [] }
  let i = startIndex
  let current: ListItem | null = null

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()
    const marker = listMarker(line)

    if (!trimmed) {
      // 列表内允许空行，仅当后续仍是缩进内容时继续
      let j = i + 1
      while (j < lines.length && !lines[j].trim()) j += 1
      if (j < lines.length && (lines[j].length - lines[j].trimStart().length) > baseIndent) {
        i = j
        continue
      }
      break
    }

    if (marker && marker.indent === baseIndent) {
      current = { tokens: parseInline(marker.content), children: [] }
      list.items.push(current)
      i += 1
      continue
    }

    if (marker && marker.indent > baseIndent && current) {
      const child = parseList(lines, i, marker.indent)
      current.children.push(child.list)
      i = child.nextIndex
      continue
    }

    if (!marker && current && (line.length - line.trimStart().length) > baseIndent) {
      current.tokens.push({ text: ' ' }, ...parseInline(trimmed))
      i += 1
      continue
    }

    break
  }

  return { list, nextIndex: i }
}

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
      blocks.push({ kind: 'h', level: 3, tokens: parseInline(trimmed.slice(4)) })
      i += 1
      continue
    }
    if (trimmed.startsWith('#### ')) {
      blocks.push({ kind: 'h', level: 4, tokens: parseInline(trimmed.slice(5)) })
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

    if (listMarker(trimmed)) {
      const parsed = parseList(lines, i, lines[i].length - lines[i].trimStart().length)
      blocks.push({ kind: 'list', ...parsed.list })
      i = parsed.nextIndex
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
      if (/^(#{3,4} |\||```|> )/.test(currentTrimmed)) break
      if (listMarker(currentTrimmed)) break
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
          ? h('code', { class: 'break-words rounded bg-gray-100 px-1 py-0.5 font-mono text-[12px] text-gray-800' }, token.text)
          : token.strong
            ? h('strong', { class: 'font-semibold text-gray-800' }, token.text)
            : token.href
              ? h('a', { href: token.href, class: 'break-words text-blue-600 hover:text-blue-700' }, token.text)
              : h('span', token.text)
      )
  }
})

const ListBlock: Component = defineComponent({
  name: 'ListBlock',
  props: { list: { type: Object as PropType<ListBlock>, required: true } },
  setup(listProps) {
    return () =>
      h(
        listProps.list.ordered ? 'ol' : 'ul',
        {
          class: listProps.list.ordered
            ? 'my-3 list-decimal space-y-1.5 break-words pl-5 text-sm leading-6 text-gray-600'
            : 'my-3 list-disc space-y-1.5 break-words pl-5 text-sm leading-6 text-gray-600',
          ...(listProps.list.ordered && listProps.list.start !== 1 ? { start: listProps.list.start } : {})
        },
        listProps.list.items.map((item) =>
          h('li', [
            h(InlineText, { tokens: item.tokens }),
            ...item.children.map((child) => h(ListBlock, { list: child }))
          ])
        )
      )
  }
})
</script>
