<template>
  <div class="g-http-message-panel" :data-kind="kind" :data-chrome="chrome" data-testid="g-http-message-panel" @focusin="emit('focusin', kind)">
    <!-- 分栏模式面板头：类型 + 协议 + 状态 + 工具条（对齐参照界面） -->
    <div v-if="chrome === 'split'" class="g-http-message-panel__header" data-testid="panel-header">
      <RiSendPlaneLine v-if="kind === 'request'" size="14" class="g-http-message-panel__header-icon" />
      <RiDownloadLine v-else size="14" class="g-http-message-panel__header-icon" />
      <span class="g-http-message-panel__header-label">{{ kindLabel }}</span>
      <span class="g-http-message-panel__header-protocol">{{ meta?.protocol || 'HTTP/1.1' }}</span>
      <span class="g-http-tab-header__status-sep">---</span>
      <span class="g-http-tab-header__status-text">{{ headerStatusText }}</span>
      <div class="g-http-message-panel__header-actions">
        <slot name="toolbar" />
      </div>
    </div>

    <div class="g-http-message-panel__viewbar">
      <GHttpMessageViewTabs
        :view="state.view"
        :suggested-view="effectiveSuggestedView"
        :kind="kind"
        @update:view="setView"
      />
      <div v-if="chrome !== 'split' && chrome !== 'tabs'" class="g-http-message-panel__actions">
        <slot name="toolbar" />
      </div>
    </div>

    <div class="g-http-message-panel__radial-wrap">
      <GRadialMenu :items="radialItems" :close-on-select="true">
      <div
        class="g-http-message-panel__content"
        @contextmenu.capture="snapshotSelection"
        @wheel="onWheel"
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
            :editable="editable"
            :max-undo-steps="maxUndoSteps"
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
            @node-select="onNodeSelect"
          />
          <GHttpHexView
            v-else-if="resolvedView === 'hex'"
            ref="viewRef"
            :content="message!.content"
            :style="viewStyle"
          />
          <GHttpRenderView
            v-else
            ref="viewRef"
            :content="contentText"
          />
        </template>
      </div>
      </GRadialMenu>
    </div>

    <div class="g-http-message-panel__searchbar">
      <GHttpMessageSearchBar
        ref="searchBarRef"
        :match-count="searchState.matches.length"
        :active-index="searchState.activeIndex"
        :defaults="searchDefaults"
        @search="onSearch"
        @prev="stepMatch(-1)"
        @next="stepMatch(1)"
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
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiDownloadLine, RiSendPlaneLine } from '@remixicon/vue'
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
import { sniffContentType } from './httpUtils/httpSniff'
import { splitHeadBody } from './httpUtils/httpTokenizer'
import { buildJsonPretty, buildXmlPretty } from './httpUtils/httpFoldTree'
import { splitTokensToLines } from './httpUtils/httpHighlight'
import { activeMatch as activeMatchOf, nextMatch, prevMatch, searchLines, DEFAULT_SEARCH_OPTIONS } from './httpUtils/httpSearch'
import { applyCodec } from './httpUtils/httpCodecs'
import { pathOfNode } from './httpUtils/httpPathOfNode'
import { stepFontSize } from './httpUtils/httpFontSizes'
import {
  createHttpViewerState,
  provideHttpViewerState
} from './composables/useHttpViewerState'
import type {
  CodecDirection,
  CodecKind,
  FoldNode,
  HttpMessageMeta,
  HttpMessagePayload,
  HttpViewMode,
  HttpMessageKind,
  SearchOptions,
  SearchState
} from './httpUtils/httpTypes'
import type { RadialMenuItem } from '../types/feedback'

interface Props {
  kind: HttpMessageKind
  message?: HttpMessagePayload | null
  view?: 'auto' | HttpViewMode
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  searchDefaults?: Partial<SearchOptions>
  active?: boolean
  editable?: boolean
  maxUndoSteps?: number
  /** 面板外框模式：tabs（工具条上移到容器标签头）/ split（带类型面板头）/ single（视图行内嵌工具条） */
  chrome?: 'tabs' | 'split' | 'single'
  meta?: HttpMessageMeta
  wheelZoom?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  message: null,
  view: 'auto',
  showLineNumbers: true,
  wordWrap: true,
  showWhitespace: false,
  searchDefaults: undefined,
  active: true,
  editable: false,
  maxUndoSteps: 5,
  chrome: 'single',
  meta: undefined,
  wheelZoom: true
})

const emit = defineEmits<{
  'view-change': [view: HttpViewMode, kind: HttpMessageKind]
  'node-select': [node: FoldNode | null, kind: HttpMessageKind]
  focusin: [kind: HttpMessageKind]
  'search-state': [state: { query: string; options: SearchOptions; matchCount: number; activeIndex: number }, kind: HttpMessageKind]
  'update:message': [payload: HttpMessagePayload, kind: HttpMessageKind]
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
  state.view = v
  state.viewOverridden = false
})

const viewRef = ref()
const searchBarRef = ref<InstanceType<typeof GHttpMessageSearchBar>>()

const contentText = computed(() => {
  const c = props.message?.content
  if (c === undefined || c === null) return ''
  if (typeof c === 'string') return c
  return new TextDecoder('utf-8', { fatal: false }).decode(c)
})

const isEmpty = computed(() => props.message == null || contentText.value === '')

const sniff = computed(() =>
  isEmpty.value
    ? { type: 'text' as const, suggestedView: 'raw' as const }
    : sniffContentType(contentText.value, props.message?.contentType)
)

// 请求面板无渲染视图（对齐参照界面）：render 建议/手动值回退 raw
const effectiveSuggestedView = computed<HttpViewMode>(() =>
  props.kind === 'request' && sniff.value.suggestedView === 'render' ? 'raw' : sniff.value.suggestedView
)

const resolvedView = computed<HttpViewMode>(() => {
  const v = state.view === 'auto' ? effectiveSuggestedView.value : state.view
  return props.kind === 'request' && v === 'render' ? 'raw' : v
})

const viewStyle = computed(() => ({ '--g-http-font-size': `${state.fontSize}px` }))

function onWheel(event: WheelEvent): void {
  if (!props.wheelZoom || !event.ctrlKey) return
  event.preventDefault()
  state.fontSize = stepFontSize(state.fontSize, event.deltaY < 0 ? 1 : -1)
}

const emptyDescription = computed(() =>
  props.kind === 'request' ? t('ui.httpViewer.emptyRequest') : t('ui.httpViewer.emptyResponse')
)
const emptyHint = computed(() =>
  props.kind === 'request' ? t('ui.httpViewer.emptyRequestHint') : t('ui.httpViewer.emptyResponseHint')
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

function setView(view: HttpViewMode): void {
  state.view = view
  state.viewOverridden = true
  emit('view-change', view, props.kind)
}

// ---------- 搜索 ----------

const searchState = ref<SearchState>({
  query: '',
  options: { ...DEFAULT_SEARCH_OPTIONS, ...props.searchDefaults },
  matches: [],
  activeIndex: -1
})
const autoScroll = ref(true)

/** 当前视图的展示文本（与视图行号一致） */
const displayText = computed(() => {
  if (resolvedView.value === 'pretty') {
    const { head, body } = splitHeadBody(contentText.value)
    const pretty = sniff.value.type === 'json'
      ? buildJsonPretty(body)
      : sniff.value.type === 'xml' || sniff.value.type === 'html'
        ? buildXmlPretty(body)
        : null
    if (pretty?.ok) {
      return (head === '' ? '' : head + '\n') + pretty.lines.map(l => l.text).join('\n')
    }
  }
  return contentText.value
})

const activeMatch = computed(() => activeMatchOf(searchState.value))

function onSearch(query: string, options: SearchOptions): void {
  if (query === '') {
    searchState.value = { query, options, matches: [], activeIndex: -1 }
    emitSearchState()
    return
  }
  // 美化视图搜索作用于完整展开的行模型
  viewRef.value?.expandAll?.()
  const lines = splitTokensToLines(displayText.value, [])
  searchState.value = searchLines(lines, query, options)
  scrollToActive()
  emitSearchState()
}

function stepMatch(dir: 1 | -1): void {
  const s = searchState.value
  if (s.matches.length === 0) return
  searchState.value = dir === 1 ? nextMatch(s) : prevMatch(s)
  scrollToActive()
  emitSearchState()
}

function scrollToActive(): void {
  if (!autoScroll.value) return
  const m = activeMatch.value
  if (m) viewRef.value?.scrollToLine?.(m.line)
}

function emitSearchState(): void {
  const s = searchState.value
  emit('search-state', { query: s.query, options: s.options, matchCount: s.matches.length, activeIndex: s.activeIndex }, props.kind)
}

watch([displayText, resolvedView], () => {
  // 内容/视图变化后重算匹配
  if (searchState.value.query !== '') onSearch(searchState.value.query, searchState.value.options)
})

// ---------- 右键菜单：编解码 + 路径筛选 ----------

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

const CODEC_KINDS: CodecKind[] = ['base64', 'url', 'htmlEntity', 'unicode', 'hex']
const CODEC_LABEL_KEYS: Record<CodecKind, string> = {
  base64: 'ui.httpViewer.codec.base64',
  url: 'ui.httpViewer.codec.url',
  htmlEntity: 'ui.httpViewer.codec.htmlEntity',
  unicode: 'ui.httpViewer.codec.unicode',
  hex: 'ui.httpViewer.codec.hex'
}

const codecModal = reactive({ visible: false, label: '', result: '', error: '' })
const pathModal = reactive<{ visible: boolean; lang: 'json' | 'xml'; body: string; expression: string }>({
  visible: false, lang: 'json', body: '', expression: ''
})

const canPathFilter = computed(() => {
  if (resolvedView.value !== 'pretty' || !selectedNode.value) return false
  return sniff.value.type === 'json' || sniff.value.type === 'xml'
})

const radialItems = computed<RadialMenuItem[]>(() => {
  const items: RadialMenuItem[] = []
  const hasSelection = selectionText.value !== ''
  const directions: CodecDirection[] = ['encode', 'decode']
  for (const dir of directions) {
    items.push({
      id: `codec-${dir}`,
      label: `${t('ui.httpViewer.codec.menu')} · ${dir === 'encode' ? t('ui.httpViewer.codec.encode') : t('ui.httpViewer.codec.decode')}`,
      disabled: !hasSelection,
      children: CODEC_KINDS.map(kind => ({
        id: `codec-${dir}-${kind}`,
        label: t(CODEC_LABEL_KEYS[kind]),
        command: () => runCodec(kind, dir)
      }))
    })
  }
  if (canPathFilter.value && selectedNode.value) {
    const lang = sniff.value.type === 'json' ? 'json' : 'xml'
    items.push({
      id: 'path-filter',
      label: lang === 'json' ? t('ui.httpViewer.pathFilter.jsonPath') : t('ui.httpViewer.pathFilter.xpath'),
      command: () => openPathFilter(lang, selectedNode.value!)
    })
  }
  return items
})

function runCodec(kind: CodecKind, direction: CodecDirection): void {
  const input = selectionText.value
  const r = applyCodec(kind, direction, input)
  codecModal.label = `${t(CODEC_LABEL_KEYS[kind])} ${direction === 'encode' ? t('ui.httpViewer.codec.encode') : t('ui.httpViewer.codec.decode')}`
  codecModal.result = r.result
  codecModal.error = r.ok ? '' : (r.error ?? t('ui.httpViewer.codec.failed'))
  codecModal.visible = true
}

function openPathFilter(lang: 'json' | 'xml', node: FoldNode): void {
  pathModal.lang = lang
  pathModal.body = splitHeadBody(contentText.value).body
  pathModal.expression = pathOfNode(node, lang)
  pathModal.visible = true
}

function onContentEdit(content: string): void {
  emit('update:message', { content, contentType: props.message?.contentType }, props.kind)
}

// ---------- 暴露 ----------

function scrollToLine(lineNumber: number): void {
  viewRef.value?.scrollToLine?.(lineNumber)
}

function openSearch(): void {
  searchBarRef.value?.openAndFocus()
}

defineExpose({ scrollToLine, openSearch, state, resolvedView })
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
