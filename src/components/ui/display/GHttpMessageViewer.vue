<template>
  <div
    class="g-http-message-viewer"
    :class="`g-http-message-viewer--${currentLayout}`"
    :data-panels="panels"
    data-testid="g-http-message-viewer"
    tabindex="0"
    @keydown="onKeydown"
  >
    <!-- 标签头（仅成对 + 标签页布局）：请求/响应 + 状态区 + 工具条 + 布局切换 -->
    <GHttpMessageTabHeader
      v-if="panels === 'both' && currentLayout === 'tabs'"
      :model-value="activeTab"
      :order="order"
      :request-meta="requestMeta"
      :response-meta="responseMeta"
      :request-empty="isEmptyPayload(request)"
      :response-empty="isEmptyPayload(response)"
      @update:model-value="activeTab = $event"
      @update:order="setOrder"
    >
      <template #trailing>
        <GHttpMessageToolbar
          v-if="!hideToolbar && activePanelState"
          :state="activePanelState"
          :send-targets="targetsFor(activeTab)"
          :font-settings="fontSettings"
          @send-to="onSendTo(activeTab, $event)"
          @export="onExport(activeTab, $event)"
          @open-font-settings="emit('open-font-settings')"
        />
        <GDropdown trigger="click" placement="bottom-end" :arrow="false">
          <template #trigger>
            <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.layout.switch')" :aria-label="t('ui.httpViewer.layout.switch')" data-testid="layout-switch-btn">
              <DdLayout size="15" />
            </button>
          </template>
          <div class="g-http-toolbar__menu">
            <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.layout.switch') }}</div>
            <button
              v-for="item in LAYOUTS"
              :key="item"
              type="button"
              class="g-http-toolbar__menu-item"
              :class="{ 'g-http-toolbar__menu-item--active': currentLayout === item }"
              :data-layout="item"
              @click="setLayout(item)"
            >
              <component :is="LAYOUT_ICONS[item]" size="14" class="g-http-toolbar__menu-icon" /><span>{{ t(`ui.httpViewer.layout.${item}`) }}</span>
            </button>
          </div>
        </GDropdown>
        <GHttpScreenshotMenu v-if="!hideToolbar" :panels="panels" @select="scope => openScreenshot(scope, 'full')" />
      </template>
    </GHttpMessageTabHeader>

    <!-- 分栏布局的布局切换条（非 tabs 布局时仍允许切回） -->
    <div v-if="panels === 'both' && currentLayout !== 'tabs'" class="g-http-message-viewer__layoutbar">
      <GDropdown trigger="click" placement="bottom-end" :arrow="false">
        <template #trigger>
          <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.layout.switch')" :aria-label="t('ui.httpViewer.layout.switch')" data-testid="layout-switch-btn">
            <DdLayout size="15" />
          </button>
        </template>
        <div class="g-http-toolbar__menu">
          <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.layout.switch') }}</div>
          <button
            v-for="item in LAYOUTS"
            :key="item"
            type="button"
            class="g-http-toolbar__menu-item"
            :class="{ 'g-http-toolbar__menu-item--active': currentLayout === item }"
            :data-layout="item"
            @click="setLayout(item)"
          >
            <component :is="LAYOUT_ICONS[item]" size="14" class="g-http-toolbar__menu-icon" /><span>{{ t(`ui.httpViewer.layout.${item}`) }}</span>
          </button>
        </div>
      </GDropdown>
      <GHttpScreenshotMenu v-if="!hideToolbar" :panels="panels" @select="scope => openScreenshot(scope, 'full')" />
    </div>

    <!-- 内容区 -->
    <div class="g-http-message-viewer__body">
      <!-- 单面板：占满，无切换，工具条内嵌视图行 -->
      <GHttpMessagePanel
        v-if="panels !== 'both'"
        v-bind="panelProps(panels)"
        chrome="single"
        :ref="setPanelRef"
        @view-change="onViewChange"
        @focusin="focusedKind = $event"
        @search-state="onSearchState"
        @update:message="onMessageUpdate"
        @context-menu="emit('context-menu', $event)"
      >
        <template v-if="!hideToolbar" #toolbar>
          <GHttpScreenshotMenu :panels="panels" @select="scope => openScreenshot(scope, 'full')" />
          <GHttpMessageToolbar
            :send-targets="targetsFor(panels)"
            :font-settings="fontSettings"
            @send-to="onSendTo(panels, $event)"
            @export="onExport(panels, $event)"
            @open-font-settings="emit('open-font-settings')"
          />
        </template>
        <template #banner><slot :name="`banner-${panels}`" /></template>
      </GHttpMessagePanel>

      <!-- 标签页布局：默认仅渲染前台面板；keepAlive 时两侧 v-show 保活 -->
      <template v-else-if="currentLayout === 'tabs'">
        <template v-if="keepAlive">
          <GHttpMessagePanel
            v-for="kind in order"
            v-show="activeTab === kind"
            :key="kind"
            v-bind="panelProps(kind)"
            chrome="tabs"
            :ref="setPanelRef"
            @view-change="onViewChange"
            @focusin="focusedKind = $event"
            @search-state="onSearchState"
            @update:message="onMessageUpdate"
            @context-menu="emit('context-menu', $event)"
          >
            <template #banner><slot :name="`banner-${kind}`" /></template>
          </GHttpMessagePanel>
        </template>
        <GHttpMessagePanel
          v-else
          :key="activeTab"
          v-bind="panelProps(activeTab)"
          chrome="tabs"
          :ref="setPanelRef"
          @view-change="onViewChange"
          @focusin="focusedKind = $event"
          @search-state="onSearchState"
          @update:message="onMessageUpdate"
          @context-menu="emit('context-menu', $event)"
        >
          <template #banner><slot :name="`banner-${activeTab}`" /></template>
        </GHttpMessagePanel>
      </template>

      <!-- 左右 / 上下布局：GSplitter，面板自带头部与工具条 -->
      <GSplitter
        v-else
        :layout="currentLayout === 'horizontal' ? 'horizontal' : 'vertical'"
        :split="split"
        :min-size="15"
        @update:split="emit('update:split', $event)"
      >
        <template #first>
          <GHttpMessagePanel
            v-bind="panelProps(order[0])"
            chrome="split"
            :ref="setPanelRef"
            @view-change="onViewChange"
            @focusin="focusedKind = $event"
            @search-state="onSearchState"
            @update:message="onMessageUpdate"
            @context-menu="emit('context-menu', $event)"
          >
            <template v-if="!hideToolbar" #toolbar>
              <GHttpMessageToolbar
                :send-targets="targetsFor(order[0])"
                :font-settings="fontSettings"
                @send-to="onSendTo(order[0], $event)"
                @export="onExport(order[0], $event)"
                @open-font-settings="emit('open-font-settings')"
              />
            </template>
            <template #banner><slot :name="`banner-${order[0]}`" /></template>
          </GHttpMessagePanel>
        </template>
        <template #second>
          <GHttpMessagePanel
            v-bind="panelProps(order[1])"
            chrome="split"
            :ref="setPanelRef"
            @view-change="onViewChange"
            @focusin="focusedKind = $event"
            @search-state="onSearchState"
            @update:message="onMessageUpdate"
            @context-menu="emit('context-menu', $event)"
          >
            <template v-if="!hideToolbar" #toolbar>
              <GHttpMessageToolbar
                :send-targets="targetsFor(order[1])"
                :font-settings="fontSettings"
                @send-to="onSendTo(order[1], $event)"
                @export="onExport(order[1], $event)"
                @open-font-settings="emit('open-font-settings')"
              />
            </template>
            <template #banner><slot :name="`banner-${order[1]}`" /></template>
          </GHttpMessagePanel>
        </template>
      </GSplitter>
    </div>
    <GHttpScreenshotHost
      v-model="screenshotOpen"
      :image="screenshotImage"
      :filename="screenshotFilename"
      :services="screenshotServices"
      :watermark="screenshotWatermark"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdLayout, DdLayoutColumn, DdLayoutRow, DdLayoutTabs } from '../icon/ddCompatIcons'
import GDropdown from '../feedback/GDropdown.vue'
import GSplitter from '../layout/GSplitter.vue'
import GHttpMessagePanel from './GHttpMessagePanel.vue'
import GHttpMessageTabHeader from './GHttpMessageTabHeader.vue'
import GHttpMessageToolbar, { type ExportFormat, type SendTarget } from './GHttpMessageToolbar.vue'
import GHttpScreenshotMenu from './GHttpScreenshotMenu.vue'
import GHttpScreenshotHost from './GHttpScreenshotHost.vue'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON } from '../form/codeEditor/bookmarkPresets'
import { useHttpViewerScreenshot } from './composables/useHttpViewerScreenshot'
import type { HttpHighlightRange, HttpViewerHighlights, HttpViewerBookmarks } from './httpUtils/httpTypes'
import type { CodeEditorBookmark } from '../types/form'
import type { HttpMessageViewerProps, ViewerEmptyText, ViewerLayout } from './httpUtils/httpViewerProps'
import { matchShortcut } from './httpUtils/httpShortcut'
import { downloadTextFile } from './httpUtils/httpDownload'
import type { HttpViewerState } from './composables/useHttpViewerState'
import type { HttpMessageKind, HttpMessageMeta, HttpMessagePayload, HttpViewMode, SearchOptions } from './httpUtils/httpTypes'
import type { PanelCaptureSnapshotHandle } from './httpUtils/httpCaptureSnapshot'

const props = withDefaults(defineProps<HttpMessageViewerProps>(), {
  request: null,
  response: null,
  requestMeta: undefined,
  responseMeta: undefined,
  panels: 'both',
  layout: 'tabs',
  split: 50,
  tabOrder: () => ['request', 'response'],
  view: 'auto',
  requestView: undefined,
  responseView: undefined,
  editable: true,
  editableRequest: undefined,
  editableResponse: undefined,
  showLineNumbers: true,
  wordWrap: true,
  showWhitespace: false,
  shortcut: 'ctrl+f',
  searchDefaults: undefined,
  maxUndoSteps: 5,
  sendTargets: undefined,
  sendTargetsByKind: undefined,
  activeTab: undefined,
  exportDownload: true,
  wheelZoom: true,
  extraViews: () => [],
  extraViewsByKind: undefined,
  contextMenu: 'library',
  fontSettings: null,
  emptyRequest: undefined,
  emptyResponse: undefined,
  renderServices: null,
  hideToolbar: false,
  keepAlive: false,
  headerViewOptions: undefined,
  highlights: undefined,
  bookmarks: undefined,
  highlightable: true,
  bookmarkable: true,
  bookmarkIcon: DEFAULT_BOOKMARK_ICON,
  bookmarkColor: DEFAULT_BOOKMARK_COLOR,
  builtinScreenshot: true,
  screenshotServices: undefined,
  screenshotWatermark: undefined,
  screenshotFilename: 'http-message'
})

const emit = defineEmits<{
  'update:request': [payload: HttpMessagePayload]
  'update:response': [payload: HttpMessagePayload]
  'update:view': [view: string]
  'update:requestView': [view: string]
  'update:responseView': [view: string]
  'update:split': [split: number]
  'update:tabOrder': [order: HttpMessageKind[]]
  'update:activeTab': [kind: HttpMessageKind]
  'update:layout': [layout: ViewerLayout]
  'send-to': [targetId: string, payload: { kind: HttpMessageKind; content: string }]
  export: [format: ExportFormat, payload: { kind: HttpMessageKind; content: string }]
  'search-state': [state: { query: string; options: SearchOptions; matchCount: number; activeIndex: number }, kind: HttpMessageKind]
  'context-menu': [payload: { x: number; y: number; kind: HttpMessageKind }]
  'open-font-settings': []
  'update:highlights': [highlights: HttpViewerHighlights]
  'update:bookmarks': [bookmarks: HttpViewerBookmarks]
  'screenshot-copied': [success: boolean]
}>()

const { t } = useI18n()

const LAYOUTS: ViewerLayout[] = ['tabs', 'horizontal', 'vertical']
const LAYOUT_ICONS: Record<ViewerLayout, Component> = { tabs: DdLayoutTabs, horizontal: DdLayoutColumn, vertical: DdLayoutRow }

const currentLayout = ref<ViewerLayout>(props.layout)
watch(() => props.layout, v => { currentLayout.value = v })

const activeTab = ref<HttpMessageKind>(props.activeTab ?? props.tabOrder[0])
watch(() => props.activeTab, v => { if (v) activeTab.value = v })
watch(activeTab, v => emit('update:activeTab', v))
const order = ref<HttpMessageKind[]>([...props.tabOrder])
watch(() => props.tabOrder, v => {
  order.value = [...v]
  if (!order.value.includes(activeTab.value)) activeTab.value = order.value[0]
})
function setLayout(layout: ViewerLayout): void {
  currentLayout.value = layout
  emit('update:layout', layout)
}
function setOrder(next: HttpMessageKind[]): void {
  order.value = next
  emit('update:tabOrder', next)
}
function messageOf(kind: HttpMessageKind): HttpMessagePayload | null {
  return kind === 'request' ? props.request : props.response
}
function metaOf(kind: HttpMessageKind): HttpMessageMeta | undefined {
  return kind === 'request' ? props.requestMeta : props.responseMeta
}
function viewOf(kind: HttpMessageKind): string {
  return (kind === 'request' ? props.requestView : props.responseView) ?? props.view
}

function editableOf(kind: HttpMessageKind): boolean {
  return (kind === 'request' ? props.editableRequest : props.editableResponse) ?? props.editable
}

function emptyOf(kind: HttpMessageKind): ViewerEmptyText | undefined {
  return kind === 'request' ? props.emptyRequest : props.emptyResponse
}
function isEmptyPayload(payload: HttpMessagePayload | null | undefined): boolean {
  if (payload == null) return true
  const c = payload.content
  return typeof c === 'string' ? c === '' : c.length === 0
}

const localHighlights = ref<HttpViewerHighlights>({ ...(props.highlights || {}) })
watch(() => props.highlights, v => { if (v) localHighlights.value = { ...v } }, { deep: true })
const localBookmarks = ref<HttpViewerBookmarks>({ ...(props.bookmarks || {}) })
watch(() => props.bookmarks, v => { if (v) localBookmarks.value = { ...v } }, { deep: true })

function updateHighlights(kind: HttpMessageKind, ranges: HttpHighlightRange[]): void {
  localHighlights.value = { ...localHighlights.value, [kind]: ranges }
  emit('update:highlights', localHighlights.value)
}
function updateBookmarks(kind: HttpMessageKind, list: CodeEditorBookmark[]): void {
  localBookmarks.value = { ...localBookmarks.value, [kind]: list }
  emit('update:bookmarks', localBookmarks.value)
}

function panelProps(kind: HttpMessageKind) {
  const empty = emptyOf(kind)
  return {
    highlights: localHighlights.value[kind] ?? [],
    bookmarks: localBookmarks.value[kind] ?? [],
    highlightable: props.highlightable,
    bookmarkable: props.bookmarkable,
    bookmarkIcon: props.bookmarkIcon,
    bookmarkColor: props.bookmarkColor,
    'onUpdate:highlights': (ranges: HttpHighlightRange[]) => updateHighlights(kind, ranges),
    'onUpdate:bookmarks': (list: CodeEditorBookmark[]) => updateBookmarks(kind, list),
    kind,
    message: messageOf(kind),
    meta: metaOf(kind),
    view: viewOf(kind),
    showLineNumbers: props.showLineNumbers,
    wordWrap: props.wordWrap,
    showWhitespace: props.showWhitespace,
    searchDefaults: props.searchDefaults,
    editable: editableOf(kind),
    prettyReadonly: props.prettyReadonly,
    maxUndoSteps: props.maxUndoSteps,
    wheelZoom: props.wheelZoom,
    extraViews: props.extraViewsByKind?.[kind] ?? props.extraViews,
    contextMenu: props.contextMenu,
    fontSettings: props.fontSettings,
    emptyTitle: empty?.title,
    emptyHint: empty?.hint,
    renderServices: props.renderServices,
    headerViewOptions: props.headerViewOptions
  }
}

function contentOf(kind: HttpMessageKind): string {
  const c = messageOf(kind)?.content
  if (c === undefined || c === null) return ''
  if (typeof c === 'string') return c
  return new TextDecoder('utf-8', { fatal: false }).decode(c)
}

function onViewChange(view: string, kind?: HttpMessageKind): void {
  emit('update:view', view as HttpViewMode)
  if (kind === 'request') emit('update:requestView', view)
  if (kind === 'response') emit('update:responseView', view)
}

function targetsFor(kind: HttpMessageKind): SendTarget[] | undefined {
  return props.sendTargetsByKind?.[kind] ?? props.sendTargets
}

function onSendTo(kind: HttpMessageKind, targetId: string): void {
  emit('send-to', targetId, { kind, content: contentOf(kind) })
}

function onExport(kind: HttpMessageKind, format: ExportFormat): void {
  const content = contentOf(kind)
  emit('export', format, { kind, content })
  if (format === 'visiblePng' || format === 'fullPng' || format === 'copyVisible' || format === 'copyFull') {
    if (props.builtinScreenshot) void shot.handleToolbarPngExport(kind, format)
    return
  }
  if (!props.exportDownload) return
  if (format === 'copy') {
    void navigator.clipboard?.writeText(content)
  } else if (format === 'download') {
    downloadTextFile(kind, content)
  }
}

interface PanelHandle extends PanelCaptureSnapshotHandle {
  kind?: HttpMessageKind
  openSearch?: () => void
  state?: HttpViewerState
}

const panelRefs = new Map<HttpMessageKind, PanelHandle>()
const panelStates = reactive<Partial<Record<HttpMessageKind, HttpViewerState>>>({})
const focusedKind = ref<HttpMessageKind | null>(null)

function setPanelRef(el: unknown): void {
  if (!el || typeof el !== 'object') return
  const handle = el as PanelHandle & { $el?: HTMLElement }
  const kind = handle.kind ?? (handle.$el?.dataset?.kind as HttpMessageKind | undefined)
  if (kind === 'request' || kind === 'response') {
    panelRefs.set(kind, handle)
    if (handle.state) panelStates[kind] = handle.state
  }
}

/** 活动面板状态（tabs 布局下工具条上移到标签头时使用） */
const activePanelState = computed(() => panelStates[activeTab.value])

/** 快捷键目标面板：单面板→该面板；tabs→前台标签；分栏→最近聚焦面板（缺省第一个） */
function shortcutTarget(): HttpMessageKind {
  if (props.panels !== 'both') return props.panels
  if (currentLayout.value === 'tabs') return activeTab.value
  return focusedKind.value ?? order.value[0]
}

function onMessageUpdate(payload: HttpMessagePayload, kind: HttpMessageKind): void {
  if (kind === 'request') emit('update:request', payload)
  else emit('update:response', payload)
}

function onSearchState(state: { query: string; options: SearchOptions; matchCount: number; activeIndex: number }, kind: HttpMessageKind): void {
  emit('search-state', state, kind)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.shortcut === '' || !matchShortcut(event, props.shortcut)) return
  event.preventDefault()
  panelRefs.get(shortcutTarget())?.openSearch?.()
}

const shot = useHttpViewerScreenshot({
  builtinScreenshot: () => props.builtinScreenshot,
  panels: () => props.panels,
  order: () => order.value,
  activeKind: () => shortcutTarget(),
  getHandle: kind => panelRefs.get(kind),
  contentOf,
  highlightsOf: kind => localHighlights.value[kind] ?? [],
  bookmarksOf: kind => localBookmarks.value[kind] ?? [],
  labels: () => ({ request: t('ui.httpViewer.request'), response: t('ui.httpViewer.response') }),
  filenamePrefix: () => props.screenshotFilename || 'http-message',
  copyBlob: () => props.screenshotServices?.copyBlob,
  onCopied: ok => emit('screenshot-copied', ok)
})
const { screenshotOpen, screenshotImage, screenshotFilename, openScreenshot, captureScreenshot } = shot

function getPanelState(kind: HttpMessageKind): HttpViewerState | undefined {
  return panelRefs.get(kind)?.state
}
defineExpose({ getPanelState, openScreenshot, captureScreenshot })
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
