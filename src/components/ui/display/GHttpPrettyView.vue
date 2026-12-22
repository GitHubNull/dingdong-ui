<template>
  <GHttpRawView
    v-if="editable"
    ref="editingRef"
    class="g-http-pretty-view-editing"
    :content="editableText"
    :kind="kind"
    :show-line-numbers="showLineNumbers"
    :word-wrap="wordWrap"
    :show-whitespace="showWhitespace"
    :search-matches="searchMatches"
    :active-match="activeMatch"
    :line-height="lineHeight"
    :virtual-threshold="virtualThreshold"
    :editable="true"
    :max-undo-steps="maxUndoSteps"
    @update:content="emit('update:content', $event)"
  />
  <div
    v-else
    ref="containerRef"
    class="g-http-view g-http-pretty-view"
    :class="{ 'g-http-view--wrap': wordWrap, 'g-http-view--gutter': showLineNumbers }"
    :style="gutterStyle"
    data-testid="g-http-pretty-view"
  >
    <div v-if="!prettyOk" class="g-http-view__banner" role="alert">
      {{ t('ui.httpViewer.pretty.parseFailed') }}
    </div>
    <div v-if="prettyOk" class="g-http-view__fold-actions">
      <button type="button" class="g-http-view__fold-btn" data-testid="expand-all" @click="expandAll">
        {{ t('ui.httpViewer.pretty.expandAll') }}
      </button>
      <button type="button" class="g-http-view__fold-btn" data-testid="collapse-all" @click="collapseAllNodes">
        {{ t('ui.httpViewer.pretty.collapseAll') }}
      </button>
    </div>
    <GVirtualScroller
      v-if="virtualized"
      ref="scrollerRef"
      :items="displayLines"
      :item-size="lineHeight"
      class="g-http-view__scroller"
    >
      <template #item="{ item }">
        <div class="g-http-view__row" :data-line="item.lineNumber">
          <GHttpLineGutter v-if="showLineNumbers" :line-number="item.lineNumber" :text="item.text" />
          <span class="g-http-view__line">
            <span
              v-if="foldNodeOf(item)"
              class="g-http-view__fold-toggle"
              :class="{ 'g-http-view__fold-toggle--collapsed': isCollapsed(foldNodeOf(item)!) }"
              role="button"
              tabindex="0"
              :data-node="foldNodeOf(item)!.id"
              @click.stop="toggleNode(foldNodeOf(item)!)"
              @keydown.enter.prevent="toggleNode(foldNodeOf(item)!)"
            >{{ isCollapsed(foldNodeOf(item)!) ? '▸' : '▾' }}</span>
            <template v-for="seg in segmentsOf(item)" :key="seg.key"><span :class="segmentClasses(seg)">{{ seg.text }}</span></template>
            <span v-if="foldNodeOf(item) && isCollapsed(foldNodeOf(item)!)" class="g-http-view__fold-ellipsis">…</span>
            <span v-if="showWhitespace" class="g-http-view__eol">↵</span>
          </span>
        </div>
      </template>
    </GVirtualScroller>
    <div v-else ref="plainRef" class="g-http-view__plain">
      <div class="g-http-view__rows">
        <div v-for="line in displayLines" :key="line.lineNumber" class="g-http-view__row" :data-line="line.lineNumber">
          <GHttpLineGutter v-if="showLineNumbers" :line-number="line.lineNumber" :text="line.text" />
          <span class="g-http-view__line">
            <span
              v-if="foldNodeOf(line)"
              class="g-http-view__fold-toggle"
              :class="{ 'g-http-view__fold-toggle--collapsed': isCollapsed(foldNodeOf(line)!) }"
              role="button"
              tabindex="0"
              :data-node="foldNodeOf(line)!.id"
              @click.stop="toggleNode(foldNodeOf(line)!)"
              @keydown.enter.prevent="toggleNode(foldNodeOf(line)!)"
            >{{ isCollapsed(foldNodeOf(line)!) ? '▸' : '▾' }}</span>
            <template v-for="seg in segmentsOf(line)" :key="seg.key"><span :class="segmentClasses(seg)">{{ seg.text }}</span></template>
            <span v-if="foldNodeOf(line) && isCollapsed(foldNodeOf(line)!)" class="g-http-view__fold-ellipsis">…</span>
            <span v-if="showWhitespace" class="g-http-view__eol">↵</span>
          </span>
        </div>
        <!-- 数据不足时填充剩余空间，行号槽延伸到底部 -->
        <div class="g-http-view__filler" data-testid="g-http-view-filler">
          <span v-if="showLineNumbers" class="g-http-view__filler-gutter" />
          <span class="g-http-view__filler-body" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GVirtualScroller from './GVirtualScroller.vue'
import GHttpLineGutter from './GHttpLineGutter.vue'
import GHttpRawView from './GHttpRawView.vue'
import { splitHeadBody } from './httpUtils/httpTokenizer'
import { splitTokensToLines } from './httpUtils/httpHighlight'
import {
  buildJsonPretty,
  buildMarkupPretty,
  collapseAll,
  nodeAtLine,
  visibleLines
} from './httpUtils/httpFoldTree'
import { sniffContentType } from './httpUtils/httpSniff'
import { segmentsForLine, type LineMatchRange, type RenderSegment } from './httpUtils/httpSegments'
import { HTTP_LINE_HEIGHT, HTTP_VIRTUAL_THRESHOLD, gutterWidthStyle, tokenClass } from './httpUtils/httpViewStyle'
import type { FoldNode, HighlightLine, HttpMessageKind, SearchMatch } from './httpUtils/httpTypes'

interface Props {
  content: string
  kind?: HttpMessageKind
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  searchMatches?: SearchMatch[]
  activeMatch?: SearchMatch | null
  lineHeight?: number
  virtualThreshold?: number
  /** 可编辑：复用 raw 高亮编辑层展示美化后的完整文本并回传编辑结果 */
  editable?: boolean
  maxUndoSteps?: number
}

const props = withDefaults(defineProps<Props>(), {
  kind: 'request',
  showLineNumbers: true,
  wordWrap: false,
  showWhitespace: false,
  searchMatches: () => [],
  activeMatch: null,
  lineHeight: HTTP_LINE_HEIGHT,
  virtualThreshold: HTTP_VIRTUAL_THRESHOLD,
  editable: false,
  maxUndoSteps: 5
})

const emit = defineEmits<{
  'node-select': [node: FoldNode | null]
  'update:content': [content: string]
}>()

const { t } = useI18n()

const containerRef = ref<HTMLElement>()
const plainRef = ref<HTMLElement>()
const scrollerRef = ref<InstanceType<typeof GVirtualScroller>>()
const editingRef = ref<InstanceType<typeof GHttpRawView>>()
const collapsed = ref<Set<string>>(new Set())
const selectedNodeId = ref<string | null>(null)

const headBody = computed(() => splitHeadBody(props.content))
const bodyType = computed(() => sniffContentType(props.content).type)

/** head 行（不参与折叠，行号在前）；有 body 时补一个空行保持头/体间隔（与原报文一致） */
const headLines = computed<HighlightLine[]>(() => {
  if (headBody.value.head === '' || headBody.value.body === '') {
    return splitTokensToLines(headBody.value.head, [])
  }
  const base = splitTokensToLines(headBody.value.head, [])
  return [...base, { lineNumber: base.length + 1, text: '', tokens: [] }]
})

const pretty = computed(() => {
  if (headBody.value.body === '') return null
  if (bodyType.value === 'json') return buildJsonPretty(headBody.value.body)
  if (bodyType.value === 'xml' || bodyType.value === 'html') return buildMarkupPretty(headBody.value.body)
  return null
})

const prettyOk = computed(() => pretty.value?.ok === true)

/** 编辑态：美化后的完整报文文本（head + 格式化 body），供 raw 编辑层复用 */
const editableText = computed(() => {
  if (!prettyOk.value || !pretty.value) return props.content
  const bodyText = pretty.value.lines.map(l => l.text).join('\n')
  return headBody.value.head === '' ? bodyText : `${headBody.value.head}\n\n${bodyText}`
})

/** 全量行 = head 行 + body pretty 行（body 行号整体偏移） */
const allLines = computed<HighlightLine[]>(() => {
  if (!prettyOk.value || !pretty.value) {
    // 降级：整段按纯文本行展示
    return splitTokensToLines(props.content, [])
  }
  const offset = headLines.value.length
  const bodyLines = pretty.value.lines.map(l => ({
    ...l,
    lineNumber: l.lineNumber + offset
  }))
  return [...headLines.value, ...bodyLines]
})

/** 折叠节点（行号已偏移到全局行号） */
const foldNodes = computed<FoldNode[]>(() => {
  if (!prettyOk.value || !pretty.value) return []
  const offset = headLines.value.length
  return pretty.value.nodes.map(n => ({ ...n, openLine: n.openLine + offset, closeLine: n.closeLine + offset }))
})

const displayLines = computed(() => visibleLines(allLines.value, foldNodes.value, collapsed.value))

const gutterStyle = computed(() => gutterWidthStyle(displayLines.value.length))

const virtualized = computed(() => !props.wordWrap && displayLines.value.length > props.virtualThreshold)

watch(() => props.content, () => {
  collapsed.value = new Set()
  selectedNodeId.value = null
})

const nodeByLine = computed(() => {
  const map = new Map<number, FoldNode>()
  for (const n of foldNodes.value) {
    if (n.closeLine > n.openLine) map.set(n.openLine, n)
  }
  return map
})

function foldNodeOf(line: HighlightLine): FoldNode | undefined {
  return nodeByLine.value.get(line.lineNumber) ?? nodeAtLine(foldNodes.value, line.lineNumber)
}

function isCollapsed(node: FoldNode): boolean {
  return collapsed.value.has(node.id)
}

function toggleNode(node: FoldNode): void {
  const next = new Set(collapsed.value)
  if (next.has(node.id)) next.delete(node.id)
  else next.add(node.id)
  collapsed.value = next
  selectedNodeId.value = node.id
  emit('node-select', node)
}

function expandAll(): void {
  collapsed.value = new Set()
}

function collapseAllNodes(): void {
  collapsed.value = collapseAll(foldNodes.value)
}

/** 注意：pretty 视图的重排行模型与原始偏移不同源，搜索匹配按行文本局部匹配。 */
const matchMap = computed(() => {
  const map = new Map<number, LineMatchRange[]>()
  for (const m of props.searchMatches) {
    // m.line 基于展示行文本（搜索引擎在面板层用 displayText 计算）
    const list = map.get(m.line) ?? []
    list.push({ start: m.column, end: m.column + (m.end - m.start), active: isActive(m) })
    map.set(m.line, list)
  }
  return map
})

function isActive(m: SearchMatch): boolean {
  const a = props.activeMatch
  return a !== null && a.start === m.start && a.end === m.end
}

function segmentsOf(line: HighlightLine): Array<RenderSegment & { key: number }> {
  return segmentsForLine(line, matchMap.value.get(line.lineNumber) ?? []).map((seg, key) => ({ ...seg, key }))
}

function segmentClasses(seg: RenderSegment): string[] {
  const classes = [tokenClass(seg.tokenType)]
  if (seg.match) classes.push('g-http-view__match')
  if (seg.activeMatch) classes.push('g-http-view__match--active')
  return classes
}

function scrollToLine(lineNumber: number): void {
  if (props.editable) {
    editingRef.value?.scrollToLine(lineNumber)
    return
  }
  if (virtualized.value) {
    // 折叠后行号不连续：找到目标在可见列表中的下标
    const idx = displayLines.value.findIndex(l => l.lineNumber >= lineNumber)
    if (idx !== -1) scrollerRef.value?.scrollToIndex(idx)
    return
  }
  const root = plainRef.value
  if (!root) return
  const row = root.querySelector(`[data-line="${lineNumber}"]`)
  if (row instanceof HTMLElement) {
    root.scrollTop = row.offsetTop - root.clientHeight / 3
  }
}

defineExpose({ scrollToLine, expandAll, collapseAllNodes })
</script>

<style scoped src="./GHttpView.styles.css"></style>
