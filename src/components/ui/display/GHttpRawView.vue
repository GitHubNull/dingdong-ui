<template>
  <div
    ref="containerRef"
    class="g-http-view g-http-raw-view"
    :class="{
      'g-http-view--wrap': effectiveWordWrap,
      'g-http-view--gutter': showLineNumbers,
      'g-http-view--bookmarkable': bookmarkable,
      'g-http-view--editing': editable
    }"
    :style="gutterStyle"
    data-testid="g-http-raw-view"
  >
    <GVirtualScroller
      v-if="virtualized"
      ref="scrollerRef"
      :items="lines"
      :item-size="lineHeight"
      class="g-http-view__scroller"
    >
      <template #item="{ item }">
        <div class="g-http-view__row" :data-line="item.lineNumber">
          <GHttpLineGutter
            v-if="showLineNumbers"
            :line-number="item.lineNumber"
            :text="item.text"
            :bookmarkable="bookmarkable"
            :bookmark="bookmarkMap.get(item.lineNumber) ?? null"
            :bookmark-icon="bookmarkIcon"
            :bookmark-color="bookmarkColor"
            @bookmark-click="(n, e) => emit('bookmark-click', n, e)"
            @bookmark-hover="(n, e) => emit('bookmark-hover', n, e)"
            @bookmark-leave="emit('bookmark-leave')"
          />
          <span class="g-http-view__line"><template v-for="seg in segmentsOf(item)" :key="seg.key"><span :class="segmentClasses(seg)" :style="seg.highlightColor ? { backgroundColor: seg.highlightColor } : undefined" :data-hl="seg.highlightColor || undefined">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
          <GHttpRowCopyButton :text="item.text" />
        </div>
      </template>
    </GVirtualScroller>
    <div v-else ref="plainRef" class="g-http-view__plain">
      <!-- 软换行 + 编辑：行与透明 textarea 同格叠放（grid），换行高度自动一致 -->
      <div v-if="editable && effectiveWordWrap" class="g-http-view__wrap-stack">
        <div class="g-http-view__rows g-http-view__rows--wrap">
          <div v-for="line in lines" :key="line.lineNumber" class="g-http-view__row" :data-line="line.lineNumber">
            <GHttpLineGutter
              v-if="showLineNumbers"
              :line-number="line.lineNumber"
              :text="line.text"
              :bookmarkable="bookmarkable"
              :bookmark="bookmarkMap.get(line.lineNumber) ?? null"
              :bookmark-icon="bookmarkIcon"
              :bookmark-color="bookmarkColor"
              @bookmark-click="(n, e) => emit('bookmark-click', n, e)"
              @bookmark-hover="(n, e) => emit('bookmark-hover', n, e)"
              @bookmark-leave="emit('bookmark-leave')"
            />
            <span class="g-http-view__line"><template v-for="seg in segmentsOf(line)" :key="seg.key"><span :class="segmentClasses(seg)" :style="seg.highlightColor ? { backgroundColor: seg.highlightColor } : undefined" :data-hl="seg.highlightColor || undefined">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
            <GHttpRowCopyButton :text="line.text" />
          </div>
        </div>
        <textarea
          ref="editorRef"
          class="g-http-view__editor g-http-view__editor--wrap"
          :class="{ 'g-http-view__editor--gutter': showLineNumbers }"
          :style="editorStyle"
          :value="content"
          spellcheck="false"
          data-testid="g-http-editor"
          @input="edit.onInput"
          @keydown="onEditorKeydown"
          @mouseup="onEditorMouseup"
          @compositionstart="edit.onCompositionStart"
          @compositionend="edit.onCompositionEnd"
        />
      </div>
      <!-- 填充区置于叠层之外：避免被 textarea 覆盖导致其空白区命中测试在 WebKit 丢选区 -->
      <div v-if="editable && effectiveWordWrap" class="g-http-view__filler" data-testid="g-http-view-filler" @click="focusEditor">
        <span v-if="showLineNumbers" class="g-http-view__filler-gutter" />
        <span class="g-http-view__filler-body" />
      </div>
      <template v-else>
        <div class="g-http-view__rows">
          <div v-for="line in lines" :key="line.lineNumber" class="g-http-view__row" :data-line="line.lineNumber">
            <GHttpLineGutter
              v-if="showLineNumbers"
              :line-number="line.lineNumber"
              :text="line.text"
              :bookmarkable="bookmarkable"
              :bookmark="bookmarkMap.get(line.lineNumber) ?? null"
              :bookmark-icon="bookmarkIcon"
              :bookmark-color="bookmarkColor"
              @bookmark-click="(n, e) => emit('bookmark-click', n, e)"
              @bookmark-hover="(n, e) => emit('bookmark-hover', n, e)"
              @bookmark-leave="emit('bookmark-leave')"
            />
            <span class="g-http-view__line"><template v-for="seg in segmentsOf(line)" :key="seg.key"><span :class="segmentClasses(seg)" :style="seg.highlightColor ? { backgroundColor: seg.highlightColor } : undefined" :data-hl="seg.highlightColor || undefined">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
            <GHttpRowCopyButton :text="line.text" />
          </div>
          <!-- 数据不足时填充剩余空间，行号槽延伸到底部 -->
          <div class="g-http-view__filler" data-testid="g-http-view-filler" @click="focusEditor">
            <span v-if="showLineNumbers" class="g-http-view__filler-gutter" />
            <span class="g-http-view__filler-body" />
          </div>
        </div>
        <textarea
          v-if="editable"
          ref="editorRef"
          class="g-http-view__editor"
          :class="{ 'g-http-view__editor--gutter': showLineNumbers }"
          :style="editorStyle"
          :value="content"
          spellcheck="false"
          data-testid="g-http-editor"
          @input="edit.onInput"
          @keydown="onEditorKeydown"
          @mouseup="onEditorMouseup"
          @compositionstart="edit.onCompositionStart"
          @compositionend="edit.onCompositionEnd"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../types/form'
import GVirtualScroller from './GVirtualScroller.vue'
import GHttpLineGutter from './GHttpLineGutter.vue'
import GHttpRowCopyButton from './GHttpRowCopyButton.vue'
import { tokenizeHttpMessage } from './httpUtils/httpTokenizer'
import { splitTokensToLines } from './httpUtils/httpHighlight'
import { segmentsForLine, type LineMatchRange, type RenderSegment } from './httpUtils/httpSegments'
import { HTTP_LINE_HEIGHT, HTTP_VIRTUAL_THRESHOLD, gutterWidthStyle, tokenClass } from './httpUtils/httpViewStyle'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON } from '../form/codeEditor/bookmarkPresets'
import { useHttpEdit } from './composables/useHttpEdit'
import type { HighlightLine, HttpHighlightRange, HttpMessageKind, SearchMatch } from './httpUtils/httpTypes'
import { lineHighlightSegments, resolveDomSelectionRange } from './httpUtils/httpTextHighlight'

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
  /** 可编辑：原始视图渲染 textarea 覆盖层（软换行时改用 grid 同格叠放保持行高对齐） */
  editable?: boolean
  maxUndoSteps?: number
  highlights?: HttpHighlightRange[]
  bookmarks?: CodeEditorBookmark[]
  bookmarkable?: boolean
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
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
  maxUndoSteps: 5,
  highlights: () => [],
  bookmarks: () => [],
  bookmarkable: false,
  bookmarkIcon: DEFAULT_BOOKMARK_ICON,
  bookmarkColor: DEFAULT_BOOKMARK_COLOR
})

const emit = defineEmits<{
  'update:content': [content: string]
  'bookmark-click': [line: number, event: MouseEvent]
  'bookmark-hover': [line: number, event: Event]
  'bookmark-leave': []
}>()

const containerRef = ref<HTMLElement>()
const plainRef = ref<HTMLElement>()
const scrollerRef = ref<InstanceType<typeof GVirtualScroller>>()
const editorRef = ref<HTMLTextAreaElement>()

// 软换行（编辑态同样生效；编辑态虚拟滚动仍关闭以对齐覆盖层）
const effectiveWordWrap = computed(() => props.wordWrap)

const tokens = computed(() => tokenizeHttpMessage(props.content, { kind: props.kind }))
const lines = computed<HighlightLine[]>(() => splitTokensToLines(props.content, tokens.value))

// 编辑态禁用虚拟滚动（覆盖层需完整行渲染对齐）
const virtualized = computed(() => !props.editable && !effectiveWordWrap.value && lines.value.length > props.virtualThreshold)

const edit = useHttpEdit({
  text: () => props.content,
  onChange: text => emit('update:content', text),
  maxUndoSteps: props.maxUndoSteps
})

const gutterStyle = computed(() => gutterWidthStyle(lines.value.length, props.bookmarkable))

const editorStyle = computed(() => {
  const style: Record<string, string> = {
    lineHeight: `${props.lineHeight}px`,
    // 与行号槽同宽 + 行内 0.5rem 缩进，保证透明 textarea 的文本网格与渲染层逐像素对齐
    paddingLeft: props.showLineNumbers ? 'calc(var(--g-http-gutter-width) + 0.5rem)' : '0.5rem'
  }
  if (!effectiveWordWrap.value) {
    style.height = `${lines.value.length * props.lineHeight}px`
  }
  return style
})

function focusEditor(): void {
  const el = editorRef.value
  if (!el) return
  el.focus()
  const end = el.value.length
  el.setSelectionRange(end, end)
}

function onEditorKeydown(event: KeyboardEvent): void {
  const el = editorRef.value
  if (el) edit.captureSnapshot(el)
  edit.onKeydown(event)
}

/** WebKit 拖选松手点在行尾文本右缘附近/之外时，焦点会停在行尾前若干字符导致行尾选不全；
 *  松手点在该行文本右缘 18px 内或之外、且焦点停在行内时，把前向选区焦点补到行尾。
 *  偏移按 textarea.value（CRLF→LF 归一化）重算，与选区同坐标系。 */
function onEditorMouseup(event: MouseEvent): void {
  const el = editorRef.value
  if (!el || el.selectionStart === el.selectionEnd) return
  if (el.selectionDirection === 'backward') return
  const rows = plainRef.value?.querySelectorAll<HTMLElement>('.g-http-view__row')
  if (!rows?.length) return
  for (const row of rows) {
    const rect = row.getBoundingClientRect()
    if (event.clientY < rect.top || event.clientY > rect.bottom) continue
    const lineEl = row.querySelector<HTMLElement>('.g-http-view__line')
    const textEndX = (lineEl?.lastElementChild ?? lineEl)?.getBoundingClientRect().right ?? 0
    const lineNo = Number(row.dataset.line || 0)
    const lineText = lines.value[lineNo - 1]?.text
    if (!lineNo || lineText === undefined || !textEndX) return
    if (event.clientX < textEndX - 18) return
    const value = el.value
    let lineStart = 0
    if (lineNo > 1) {
      let seen = 0
      for (let i = 0; i < value.length && seen < lineNo - 1; i++) {
        if (value.charCodeAt(i) === 10) { seen++; lineStart = i + 1 }
      }
    }
    const lineEnd = lineStart + lineText.length
    if (el.selectionEnd >= lineStart && el.selectionEnd < lineEnd) {
      el.setSelectionRange(el.selectionStart, lineEnd, 'forward')
    }
    return
  }
}

/** 行号 → 行内相对匹配段（搜索引擎在展示行文本上计算，line/column 即展示行空间） */
const matchMap = computed(() => {
  const map = new Map<number, LineMatchRange[]>()
  for (const m of props.searchMatches) {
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

const contentLineStarts = computed(() => {
  const starts: number[] = [0]
  for (let i = 0; i < props.content.length; i++) {
    if (props.content.charCodeAt(i) === 10) starts.push(i + 1)
  }
  return starts
})

const bookmarkMap = computed(() => {
  const map = new Map<number, CodeEditorBookmark>()
  for (const b of props.bookmarks) map.set(b.line, b)
  return map
})

function segmentsOf(line: HighlightLine): Array<RenderSegment & { key: number }> {
  const lineStart = contentLineStarts.value[line.lineNumber - 1] ?? 0
  const hl = lineHighlightSegments(props.highlights, lineStart, line.text.length)
  return segmentsForLine(line, matchMap.value.get(line.lineNumber) ?? [], hl).map((seg, key) => ({ ...seg, key }))
}

function resolveSelectionOffsets(selection: Selection | null): { start: number; end: number } | null {
  if (!containerRef.value) return null
  return resolveDomSelectionRange(containerRef.value, selection, n => contentLineStarts.value[n - 1])
}

/** textarea.value 将 CRLF 归一化为 LF：选区偏移须按「前置换行数」加回每行一个 \\r 换算回 content 坐标 */
function convertEditorOffsets(start: number, end: number): { start: number; end: number } {
  const el = editorRef.value
  const value = el ? el.value : props.content.replace(/\r\n/g, '\n')
  const shift = (offset: number): number => {
    let breaks = 0
    const limit = Math.min(offset, value.length)
    for (let i = 0; i < limit; i++) {
      if (value.charCodeAt(i) === 10) breaks++
    }
    return offset + breaks
  }
  return { start: shift(start), end: shift(end) }
}

function getCaptureSlice(full: boolean): { lines: HighlightLine[]; lineStarts: number[] } {
  const all = lines.value
  const starts = contentLineStarts.value
  if (full) return { lines: all, lineStarts: starts }
  const total = all.length
  const scrollerEl = virtualized.value
    ? ((scrollerRef.value as unknown as { $el?: HTMLElement } | undefined)?.$el ?? null)
    : plainRef.value ?? null
  const top = scrollerEl?.scrollTop ?? 0
  const viewH = scrollerEl?.clientHeight || props.lineHeight * 30
  const start = Math.max(0, Math.floor(top / props.lineHeight) - 2)
  const end = Math.min(total, Math.ceil((top + viewH) / props.lineHeight) + 2)
  return { lines: all.slice(start, end), lineStarts: starts.slice(start, end) }
}

function segmentClasses(seg: RenderSegment): string[] {
  const classes = [tokenClass(seg.tokenType)]
  if (seg.match) classes.push('g-http-view__match')
  if (seg.activeMatch) classes.push('g-http-view__match--active')
  return classes
}

/** 滚动到指定行（搜索定位用） */
function scrollToLine(lineNumber: number): void {
  if (virtualized.value) {
    scrollerRef.value?.scrollToIndex(lineNumber - 1)
    return
  }
  const root = plainRef.value
  if (!root) return
  const row = root.querySelector(`[data-line="${lineNumber}"]`)
  if (row instanceof HTMLElement) {
    root.scrollTop = row.offsetTop - root.clientHeight / 3
  }
}

defineExpose({ scrollToLine, resolveSelectionOffsets, getCaptureSlice, snapSelectionToLineEnd: onEditorMouseup, convertEditorOffsets })
</script>

<style scoped src="./GHttpView.styles.css"></style>
