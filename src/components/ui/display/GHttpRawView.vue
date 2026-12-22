<template>
  <div
    ref="containerRef"
    class="g-http-view g-http-raw-view"
    :class="{
      'g-http-view--wrap': effectiveWordWrap,
      'g-http-view--gutter': showLineNumbers,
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
          <GHttpLineGutter v-if="showLineNumbers" :line-number="item.lineNumber" :text="item.text" :copyable="!editable" />
          <span class="g-http-view__line"><template v-for="seg in segmentsOf(item)" :key="seg.key"><span :class="segmentClasses(seg)">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
        </div>
      </template>
    </GVirtualScroller>
    <div v-else ref="plainRef" class="g-http-view__plain">
      <!-- 软换行 + 编辑：行与透明 textarea 同格叠放（grid），换行高度自动一致 -->
      <div v-if="editable && effectiveWordWrap" class="g-http-view__wrap-stack">
        <div class="g-http-view__rows g-http-view__rows--wrap">
          <div v-for="line in lines" :key="line.lineNumber" class="g-http-view__row" :data-line="line.lineNumber">
            <GHttpLineGutter v-if="showLineNumbers" :line-number="line.lineNumber" :text="line.text" :copyable="false" />
            <span class="g-http-view__line"><template v-for="seg in segmentsOf(line)" :key="seg.key"><span :class="segmentClasses(seg)">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
          </div>
          <div class="g-http-view__filler" data-testid="g-http-view-filler" @click="focusEditor">
            <span v-if="showLineNumbers" class="g-http-view__filler-gutter" />
            <span class="g-http-view__filler-body" />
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
          @compositionstart="edit.onCompositionStart"
          @compositionend="edit.onCompositionEnd"
        />
      </div>
      <template v-else>
        <div class="g-http-view__rows">
          <div v-for="line in lines" :key="line.lineNumber" class="g-http-view__row" :data-line="line.lineNumber">
            <GHttpLineGutter v-if="showLineNumbers" :line-number="line.lineNumber" :text="line.text" :copyable="!editable" />
            <span class="g-http-view__line"><template v-for="seg in segmentsOf(line)" :key="seg.key"><span :class="segmentClasses(seg)">{{ seg.text }}</span></template><span v-if="showWhitespace" class="g-http-view__eol">↵</span></span>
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
          @compositionstart="edit.onCompositionStart"
          @compositionend="edit.onCompositionEnd"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import GVirtualScroller from './GVirtualScroller.vue'
import GHttpLineGutter from './GHttpLineGutter.vue'
import { tokenizeHttpMessage } from './httpUtils/httpTokenizer'
import { splitTokensToLines } from './httpUtils/httpHighlight'
import { segmentsForLine, type LineMatchRange, type RenderSegment } from './httpUtils/httpSegments'
import { HTTP_LINE_HEIGHT, HTTP_VIRTUAL_THRESHOLD, gutterDigits, gutterWidthStyle, tokenClass } from './httpUtils/httpViewStyle'
import { useHttpEdit } from './composables/useHttpEdit'
import type { HighlightLine, HttpMessageKind, SearchMatch } from './httpUtils/httpTypes'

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
  'update:content': [content: string]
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

const gutterStyle = computed(() => gutterWidthStyle(lines.value.length))

const editorStyle = computed(() => {
  const style: Record<string, string> = {
    lineHeight: `${props.lineHeight}px`,
    paddingLeft: props.showLineNumbers ? `calc(${gutterDigits(lines.value.length)}ch + 1.5rem)` : '0.5rem'
  }
  if (!effectiveWordWrap.value) {
    style.height = `${lines.value.length * props.lineHeight}px`
    style.minHeight = '100%'
  }
  return style
})

function focusEditor(): void {
  editorRef.value?.focus()
}

function onEditorKeydown(event: KeyboardEvent): void {
  const el = editorRef.value
  if (el) edit.captureSnapshot(el)
  edit.onKeydown(event)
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

function segmentsOf(line: HighlightLine): Array<RenderSegment & { key: number }> {
  return segmentsForLine(line, matchMap.value.get(line.lineNumber) ?? []).map((seg, key) => ({ ...seg, key }))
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

defineExpose({ scrollToLine })
</script>

<style scoped src="./GHttpView.styles.css"></style>
