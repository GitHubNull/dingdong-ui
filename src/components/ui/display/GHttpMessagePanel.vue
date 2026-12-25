<template>
  <div ref="panelRootRef" class="g-http-message-panel" :data-kind="kind" :data-chrome="chrome" data-testid="g-http-message-panel" @focusin="emit('focusin', kind)">
    <!-- 分栏模式面板头：类型 + 协议 + 状态 + 工具条（对齐参照界面） -->
    <div v-if="chrome === 'split'" class="g-http-message-panel__header" data-testid="panel-header">
      <DdSend v-if="kind === 'request'" size="14" class="g-http-message-panel__header-icon" />
      <DdDownload v-else size="14" class="g-http-message-panel__header-icon" />
      <span class="g-http-message-panel__header-label">{{ kindLabel }}</span>
      <span class="g-http-message-panel__header-protocol">{{ meta?.protocol || 'HTTP/1.1' }}</span>
      <span class="g-http-tab-header__status-sep">---</span>
      <span class="g-http-tab-header__status-text">{{ headerStatusText }}</span>
      <span v-for="badge in meta?.badges ?? []" :key="badge" class="g-http-tab-header__meta-badge">{{ badge }}</span>
      <div class="g-http-message-panel__header-actions">
        <slot name="toolbar" />
      </div>
    </div>

    <div class="g-http-message-panel__viewbar">
      <GHttpMessageViewTabs
        :view="state.view"
        :suggested-view="effectiveSuggestedView"
        :kind="kind"
        :extra-views="extraViews"
        @update:view="setView"
      />
      <div v-if="chrome !== 'split' && chrome !== 'tabs'" class="g-http-message-panel__actions">
        <slot name="toolbar" />
      </div>
    </div>

    <div v-if="$slots.banner" class="g-http-message-panel__banner">
      <slot name="banner" />
    </div>

    <div class="g-http-message-panel__radial-wrap">
      <GRadialMenu :items="radialItems" :close-on-select="true" :disabled="contextMenu !== 'library'">
        <div
          class="g-http-message-panel__content"
          @contextmenu.capture="snapshotSelection"
          @contextmenu="onContentContextMenu"
          @mouseup="onContentMouseup"
          @keyup="ann.onContentKeyup"
          @wheel="onPanelWheel"
        >
          <GEmpty
            v-if="isEmpty"
            class="g-http-message-panel__empty"
            :description="emptyDescription"
            :type="'default'"
            size="large"
          >
            <template #description>
              <div class="g-http-message-panel__empty-text">
                <p class="g-http-message-panel__empty-title">{{ emptyDescription }}</p>
                <p class="g-http-message-panel__empty-hint">{{ emptyHint }}</p>
              </div>
            </template>
          </GEmpty>

          <template v-else>
            <GHttpRawView
              v-if="resolvedView === 'raw'"
              ref="viewRef"
              :content="contentText"
              :kind="kind"
              :show-line-numbers="state.showLineNumbers"
              :word-wrap="state.wordWrap"
              :show-whitespace="state.showWhitespace"
              :search-matches="searchState.matches"
              :active-match="activeMatch"
              :style="viewStyle"
              :line-height="viewLineHeight"
              :editable="editable"
              :max-undo-steps="maxUndoSteps"
              v-bind="viewBindings"
              @update:content="onContentEdit"
            />
            <GHttpPrettyView
              v-else-if="resolvedView === 'pretty'"
              ref="viewRef"
              :content="contentText"
              :kind="kind"
              :show-line-numbers="state.showLineNumbers"
              :word-wrap="state.wordWrap"
              :show-whitespace="state.showWhitespace"
              :search-matches="searchState.matches"
              :active-match="activeMatch"
              :style="viewStyle"
              :line-height="viewLineHeight"
              :editable="prettyReadonly ? false : editable"
              :max-undo-steps="maxUndoSteps"
              :header-view-options="headerViewOptions"
              v-bind="viewBindings"
              @node-select="onNodeSelect"
              @update:content="onContentEdit"
            />
            <GHttpHexView
              v-else-if="resolvedView === 'hex'"
              ref="viewRef"
              :content="message!.content"
              :bytes="hexBytes"
              :editable="editable"
              :show-line-numbers="state.showLineNumbers"
              :font-settings="effectiveFontSettings"
              :search-query="searchState.query"
              :search-options="searchState.options"
              :style="viewStyle"
              @search-results="onHexResults"
              @update:bytes="onHexBytes"
            />
            <GHttpRenderView
              v-else
              ref="viewRef"
              :content="contentText"
              :raw-body="renderParts.body"
              :content-type="renderParts.contentType"
              :headers="renderParts.headers"
              :is-request="kind === 'request'"
              :font-settings="effectiveFontSettings"
              :services="renderServices ?? undefined"
              :style="viewStyle"
            />
          </template>
        </div>
      </GRadialMenu>
    </div>

    <div class="g-http-message-panel__searchbar">
      <GHttpMessageSearchBar
        ref="searchBarRef"
        :match-count="matchCount"
        :active-index="activeIndex"
        :defaults="searchDefaults"
        :replace-enabled="!isHexView"
        @search="onSearch"
        @prev="stepMatch(-1)"
        @next="stepMatch(1)"
        @replace="onReplace"
        @update:auto-scroll="autoScroll = $event"
      />
    </div>

    <GHttpCodecResultModal
      v-model="codecModal.visible"
      :label="codecModal.label"
      :result="codecModal.result"
      :error="codecModal.error"
    />
    <GHttpPathFilterModal
      v-model="pathModal.visible"
      :lang="pathModal.lang"
      :body="pathModal.body"
      :initial-expression="pathModal.expression"
    />
    <GHttpAnnotationOverlays
      v-bind="overlayBindings"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdDownload, DdSend } from '../icon/ddCompatIcons'
import GEmpty from './GEmpty.vue'
import GRadialMenu from '../feedback/GRadialMenu.vue'
import GHttpRawView from './GHttpRawView.vue'
import GHttpPrettyView from './GHttpPrettyView.vue'
import GHttpHexView from './GHttpHexView.vue'
import GHttpRenderView from './GHttpRenderView.vue'
import GHttpMessageViewTabs from './GHttpMessageViewTabs.vue'
import GHttpMessageSearchBar from './GHttpMessageSearchBar.vue'
import GHttpCodecResultModal from './GHttpCodecResultModal.vue'
import GHttpPathFilterModal from './GHttpPathFilterModal.vue'
import GHttpAnnotationOverlays from './GHttpAnnotationOverlays.vue'
import { sniffContentType } from './httpUtils/httpSniff'
import { splitHeadBody } from './httpUtils/httpTokenizer'
import { buildJsonPretty, buildMarkupPretty } from './httpUtils/httpFoldTree'
import { stepFontSize } from './httpUtils/httpFontSizes'
import { HTTP_LINE_HEIGHT } from './httpUtils/httpViewStyle'
import { parseHttpMessageParts } from './httpUtils/httpMessageParts'
import { lfOffsetToContent } from './httpUtils/eolOffsets'
import { createHttpViewerState, provideHttpViewerState } from './composables/useHttpViewerState'
import { useHttpPanelSearch } from './composables/useHttpPanelSearch'
import { useHttpPanelExtras } from './composables/useHttpPanelExtras'
import { useHttpMessageReplace } from './composables/useHttpMessageReplace'
import { useHttpPanelAnnotations } from './composables/useHttpPanelAnnotations'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON } from '../form/codeEditor/bookmarkPresets'
import type { CodeEditorBookmark } from '../types/form'
import type { HttpMessagePanelProps } from './httpUtils/httpViewerProps'
import type {
  FoldNode, HttpFontSettings, HttpMessagePayload,
  HttpViewMode, HttpMessageKind, HttpHighlightRange, SearchOptions
} from './httpUtils/httpTypes'
import type { HttpReplaceRequest, TextRange } from './httpUtils/httpReplace'

const props = withDefaults(defineProps<HttpMessagePanelProps>(), {
  message: null,
  view: 'auto',
  showLineNumbers: true,
  wordWrap: true,
  showWhitespace: false,
  searchDefaults: undefined,
  active: true,
  editable: false,
  prettyReadonly: false,
  maxUndoSteps: 5,
  chrome: 'single',
  meta: undefined,
  wheelZoom: true,
  extraViews: () => [],
  contextMenu: 'library',
  fontSettings: null,
  emptyTitle: undefined,
  emptyHint: undefined,
  renderServices: null,
  headerViewOptions: undefined,
  highlights: () => [],
  bookmarks: () => [],
  highlightable: true,
  bookmarkable: true,
  bookmarkIcon: DEFAULT_BOOKMARK_ICON,
  bookmarkColor: DEFAULT_BOOKMARK_COLOR
})

const emit = defineEmits<{
  'view-change': [view: string, kind: HttpMessageKind]
  'node-select': [node: FoldNode | null, kind: HttpMessageKind]
  focusin: [kind: HttpMessageKind]
  'search-state': [state: { query: string; options: SearchOptions; matchCount: number; activeIndex: number }, kind: HttpMessageKind]
  'update:message': [payload: HttpMessagePayload, kind: HttpMessageKind]
  'update:highlights': [ranges: HttpHighlightRange[]]
  'update:bookmarks': [list: CodeEditorBookmark[]]
  'context-menu': [payload: { x: number; y: number; kind: HttpMessageKind }]
}>()

const { t } = useI18n()

const state = createHttpViewerState({
  view: props.view,
  showLineNumbers: props.showLineNumbers,
  wordWrap: props.wordWrap,
  showWhitespace: props.showWhitespace
})
provideHttpViewerState(state)

watch(() => props.view, (v) => {
  state.view = v ?? 'auto'
  state.viewOverridden = false
})

watch(() => props.fontSettings?.size, (size) => {
  if (typeof size === 'number' && Number.isFinite(size)) state.fontSize = size
}, { immediate: true })
const viewRef = ref<any>()
const searchBarRef = ref<InstanceType<typeof GHttpMessageSearchBar>>()

const contentText = computed(() => {
  const c = props.message?.content
  if (c === undefined || c === null) return ''
  if (typeof c === 'string') return c
  return new TextDecoder('utf-8', { fatal: false }).decode(c)
})

const isEmpty = computed(() => props.message == null || contentText.value === '')

const hexBytes = computed<Uint8Array | null>(() => {
  if (props.message?.bytes instanceof Uint8Array) return props.message.bytes
  return props.message?.content instanceof Uint8Array ? props.message.content : null
})

const sniff = computed(() =>
  isEmpty.value
    ? { type: 'text' as const, suggestedView: 'raw' as const }
    : sniffContentType(contentText.value, props.message?.contentType)
)

// 请求面板无渲染视图（对齐参照界面）：render 建议/手动值回退 raw
const effectiveSuggestedView = computed<HttpViewMode>(() =>
  props.kind === 'request' && sniff.value.suggestedView === 'render' ? 'raw' : sniff.value.suggestedView
)

const BASE_VIEWS: HttpViewMode[] = ['raw', 'pretty', 'hex', 'render']

const resolvedView = computed<HttpViewMode>(() => {
  let v: string
  if (state.view === 'auto') v = effectiveSuggestedView.value
  else {
    const extra = props.extraViews.find(item => item.id === state.view)
    v = extra ? extra.view ?? 'raw' : BASE_VIEWS.includes(state.view as HttpViewMode) ? state.view : 'raw'
  }
  return props.kind === 'request' && v === 'render' ? 'raw' : v as HttpViewMode
})

const effectiveFontSettings = computed<HttpFontSettings | null>(() => {
  if (!props.fontSettings && !state.fontFamily && !state.lineHeight) return null
  return { family: state.fontFamily ?? props.fontSettings?.family, size: state.fontSize, lineHeight: state.lineHeight ?? props.fontSettings?.lineHeight }
})

const viewLineHeight = computed(() => {
  const ratio = state.lineHeight ?? props.fontSettings?.lineHeight
  if (!props.fontSettings && !state.lineHeight) return HTTP_LINE_HEIGHT
  return Math.max(1, Math.round(state.fontSize * (ratio ?? 1.4)))
})

const viewStyle = computed(() => {
  const style: Record<string, string> = {
    '--g-http-font-size': `${state.fontSize}px`,
    '--g-http-line-height': `${viewLineHeight.value}px`
  }
  const family = state.fontFamily || props.fontSettings?.family
  if (family) style.fontFamily = family
  return style
})

function onPanelWheel(event: WheelEvent): void {
  ann.closePalette()
  onWheel(event)
}

function onWheel(event: WheelEvent): void {
  if (!props.wheelZoom || !event.ctrlKey) return
  event.preventDefault()
  state.fontSize = stepFontSize(state.fontSize, event.deltaY < 0 ? 1 : -1)
}

const emptyDescription = computed(() =>
  props.emptyTitle ?? (props.kind === 'request' ? t('ui.httpViewer.emptyRequest') : t('ui.httpViewer.emptyResponse'))
)
const emptyHint = computed(() =>
  props.emptyHint ?? (props.kind === 'request' ? t('ui.httpViewer.emptyRequestHint') : t('ui.httpViewer.emptyResponseHint'))
)

const kindLabel = computed(() =>
  props.kind === 'request' ? t('ui.httpViewer.request') : t('ui.httpViewer.response')
)

const headerStatusText = computed(() => {
  if (isEmpty.value) {
    return props.kind === 'request' ? t('ui.httpViewer.noRequestSelected') : t('ui.httpViewer.emptyResponse')
  }
  const meta = props.meta
  if (!meta) return ''
  if (props.kind === 'request') return [meta.method, meta.url].filter(Boolean).join(' ')
  return [meta.status, meta.statusText].filter(v => v !== undefined && v !== '').join(' ')
})

function setView(view: string): void {
  state.view = view
  state.viewOverridden = true
  emit('view-change', view, props.kind)
}


/** 当前视图的展示文本（与视图行号一致） */
const displayText = computed(() => {
  if (resolvedView.value === 'pretty') {
    const { head, body } = splitHeadBody(contentText.value)
    const pretty = sniff.value.type === 'json'
      ? buildJsonPretty(body)
      : sniff.value.type === 'xml' || sniff.value.type === 'html'
        ? buildMarkupPretty(body)
        : null
    if (pretty?.ok) {
      return (head === '' ? '' : head + '\n\n') + pretty.lines.map(l => l.text).join('\n')
    }
  }
  return contentText.value
})

const isHexView = computed(() => resolvedView.value === 'hex')

function emitSearchState(): void {
  const s = searchState.value
  emit('search-state', { query: s.query, options: s.options, matchCount: matchCount.value, activeIndex: activeIndex.value }, props.kind)
}

const {
  searchState,
  autoScroll,
  matchCount,
  activeIndex,
  activeMatch,
  onSearch,
  stepMatch,
  onHexResults,
  reSearch
} = useHttpPanelSearch({
  searchDefaults: props.searchDefaults,
  isHex: () => isHexView.value,
  displayText: () => displayText.value,
  getView: () => viewRef.value,
  onChange: emitSearchState
})

watch([displayText, resolvedView], () => {
  // 内容/视图变化后重算匹配
  reSearch()
})

const renderParts = computed(() => parseHttpMessageParts(contentText.value))

const selectedNode = ref<FoldNode | null>(null)
const selectionText = ref('')

function onNodeSelect(node: FoldNode | null): void {
  selectedNode.value = node
  emit('node-select', node, props.kind)
}

function snapshotSelection(): void {
  const sel = typeof window !== 'undefined' ? window.getSelection() : null
  selectionText.value = sel ? sel.toString() : ''
}

function onContentMouseup(event: MouseEvent): void {
  // WebKit 拖选后 mouseup 不派发到 textarea，行尾补全挂面板容器（先于色板读取选区）
  viewRef.value?.snapSelectionToLineEnd?.(event)
  ann.onContentMouseup(event)
}

function onContentContextMenu(event: MouseEvent): void {
  if (props.contextMenu !== 'custom') return
  event.preventDefault()
  emit('context-menu', { x: event.clientX, y: event.clientY, kind: props.kind })
}

const panelRootRef = ref<HTMLElement>()
const { codecModal, pathModal, radialItems } = useHttpPanelExtras({
  t,
  isPretty: () => resolvedView.value === 'pretty',
  sniffType: () => sniff.value.type,
  selectedNode,
  selectionText,
  contentText: () => contentText.value
})

function resolveSelectionRange(): TextRange | null {
  const text = contentText.value
  const root = panelRootRef.value
  if (resolvedView.value === 'raw' && root) {
    const ta = root.querySelector<HTMLTextAreaElement>('[data-testid="g-http-editor"]')
    if (ta && ta.selectionStart !== ta.selectionEnd) {
      // textarea 选区是 LF 归一化坐标，须换算回 contentText（可能含 CRLF）坐标系
      const start = Math.max(0, Math.min(text.length, lfOffsetToContent(text, ta.selectionStart)))
      const end = Math.max(start, Math.min(text.length, lfOffsetToContent(text, ta.selectionEnd)))
      return { start, end }
    }
  }
  const sel = typeof window !== 'undefined' ? window.getSelection() : null
  const selected = sel?.toString() ?? ''
  if (selected) {
    const idx = text.indexOf(selected)
    if (idx !== -1) return { start: idx, end: idx + selected.length }
  }
  return null
}

const replacer = useHttpMessageReplace({
  contentText: () => contentText.value,
  resolveSelection: resolveSelectionRange,
  activeStart: () => resolvedView.value === 'raw' && activeMatch.value ? activeMatch.value.start : null,
  applyContent: nextContent => onContentEdit(nextContent),
  onSearched: (query, opts) => { onSearch(query, opts); reSearch() }
})

function onReplace(req: HttpReplaceRequest): void {
  replacer.runReplace(req)
}

function onContentEdit(content: string): void {
  emit('update:message', { content, contentType: props.message?.contentType }, props.kind)
}
function onHexBytes(bytes: Uint8Array): void {
  emit('update:message', { content: bytes, contentType: props.message?.contentType }, props.kind)
}


function scrollToLine(lineNumber: number): void {
  viewRef.value?.scrollToLine?.(lineNumber)
}

function openSearch(): void {
  searchBarRef.value?.openAndFocus()
}

const { ann, viewBindings, overlayBindings } = useHttpPanelAnnotations({
  rootRef: panelRootRef, viewRef, resolvedView, isEmpty,
  // 换算基准必须与 textarea 实际承载的文本同源：raw 视图是原文，pretty 编辑态是美化文本
  content: () => displayText.value,
  highlights: () => props.highlights ?? [], bookmarks: () => props.bookmarks ?? [],
  bookmarkable: () => props.bookmarkable ?? true, highlightable: () => props.highlightable ?? true,
  bookmarkIcon: () => props.bookmarkIcon, bookmarkColor: () => props.bookmarkColor,
  emitHighlights: next => emit('update:highlights', next), emitBookmarks: next => emit('update:bookmarks', next)
})

function getCaptureSlice(full: boolean) {
  return viewRef.value?.getCaptureSlice?.(full) ?? { lines: [], lineStarts: [] }
}

function getCaptureMeta() {
  return { fontSize: state.fontSize, lineHeight: viewLineHeight.value, showLineNumbers: state.showLineNumbers,
    fontFamily: viewStyle.value.fontFamily || 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }
}

defineExpose({ kind: props.kind, scrollToLine, openSearch, setView, state, resolvedView,
  lastReplaceCount: replacer.lastReplaceCount, getCaptureSlice, getCaptureMeta,
  openBookmark: ann.openBookmarkAt, clearHighlights: ann.clearAllHighlights })
</script>

<style scoped src="./GHttpMessagePanel.vars.css"></style>
<style scoped src="./GHttpMessageViewer.styles.css"></style>
