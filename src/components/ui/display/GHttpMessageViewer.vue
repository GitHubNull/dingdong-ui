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
          v-if="activePanelState"
          :state="activePanelState"
          :send-targets="sendTargets"
          @send-to="onSendTo(activeTab, $event)"
          @export="onExport(activeTab, $event)"
        />
        <GDropdown trigger="click" placement="bottom-end" :arrow="false">
          <template #trigger>
            <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.layout.switch')" :aria-label="t('ui.httpViewer.layout.switch')" data-testid="layout-switch-btn">
              <RiLayoutLine size="15" />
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
              {{ t(`ui.httpViewer.layout.${item}`) }}
            </button>
          </div>
        </GDropdown>
      </template>
    </GHttpMessageTabHeader>

    <!-- 分栏布局的布局切换条（非 tabs 布局时仍允许切回） -->
    <div v-if="panels === 'both' && currentLayout !== 'tabs'" class="g-http-message-viewer__layoutbar">
      <GDropdown trigger="click" placement="bottom-end" :arrow="false">
        <template #trigger>
          <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.layout.switch')" :aria-label="t('ui.httpViewer.layout.switch')" data-testid="layout-switch-btn">
            <RiLayoutLine size="15" />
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
            {{ t(`ui.httpViewer.layout.${item}`) }}
          </button>
        </div>
      </GDropdown>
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
      >
        <template #toolbar>
          <GHttpMessageToolbar
            :send-targets="sendTargets"
            @send-to="onSendTo(panels, $event)"
            @export="onExport(panels, $event)"
          />
        </template>
      </GHttpMessagePanel>

      <!-- 标签页布局：仅渲染前台面板，工具条在标签头 -->
      <GHttpMessagePanel
        v-else-if="currentLayout === 'tabs'"
        :key="activeTab"
        v-bind="panelProps(activeTab)"
        chrome="tabs"
        :ref="setPanelRef"
        @view-change="onViewChange"
        @focusin="focusedKind = $event"
        @search-state="onSearchState"
        @update:message="onMessageUpdate"
      />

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
          >
            <template #toolbar>
              <GHttpMessageToolbar
                :send-targets="sendTargets"
                @send-to="onSendTo(order[0], $event)"
                @export="onExport(order[0], $event)"
              />
            </template>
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
          >
            <template #toolbar>
              <GHttpMessageToolbar
                :send-targets="sendTargets"
                @send-to="onSendTo(order[1], $event)"
                @export="onExport(order[1], $event)"
              />
            </template>
          </GHttpMessagePanel>
        </template>
      </GSplitter>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiLayoutLine } from '@remixicon/vue'
import GDropdown from '../feedback/GDropdown.vue'
import GSplitter from '../layout/GSplitter.vue'
import GHttpMessagePanel from './GHttpMessagePanel.vue'
import GHttpMessageTabHeader from './GHttpMessageTabHeader.vue'
import GHttpMessageToolbar, { type ExportFormat, type SendTarget } from './GHttpMessageToolbar.vue'
import { matchShortcut } from './httpUtils/httpShortcut'
import type { HttpViewerState } from './composables/useHttpViewerState'
import type {
  HttpMessageKind,
  HttpMessageMeta,
  HttpMessagePayload,
  HttpViewMode,
  SearchOptions
} from './httpUtils/httpTypes'

export type ViewerLayout = 'tabs' | 'horizontal' | 'vertical'
export type ViewerPanels = 'both' | 'request' | 'response'

interface Props {
  request?: HttpMessagePayload | null
  response?: HttpMessagePayload | null
  requestMeta?: HttpMessageMeta
  responseMeta?: HttpMessageMeta
  /** 单面板模式：只显示请求或响应，占满并隐藏布局切换 */
  panels?: ViewerPanels
  layout?: ViewerLayout
  /** 分栏占比（0-100），v-model:split */
  split?: number
  /** 标签/分栏顺序，v-model:tabOrder */
  tabOrder?: HttpMessageKind[]
  view?: 'auto' | HttpViewMode
  editable?: boolean
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  /** 搜索快捷键，如 'ctrl+f'；空串禁用 */
  shortcut?: string
  searchDefaults?: Partial<SearchOptions>
  maxUndoSteps?: number
  sendTargets?: SendTarget[]
  /** 导出内置浏览器下载兜底 */
  exportDownload?: boolean
  /** Ctrl+滚轮缩放面板字号（按档位跳变） */
  wheelZoom?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  request: null,
  response: null,
  requestMeta: undefined,
  responseMeta: undefined,
  panels: 'both',
  layout: 'tabs',
  split: 50,
  tabOrder: () => ['request', 'response'],
  view: 'auto',
  editable: true,
  showLineNumbers: true,
  wordWrap: true,
  showWhitespace: false,
  shortcut: 'ctrl+f',
  searchDefaults: undefined,
  maxUndoSteps: 5,
  sendTargets: undefined,
  exportDownload: true,
  wheelZoom: true
})

const emit = defineEmits<{
  'update:request': [payload: HttpMessagePayload]
  'update:response': [payload: HttpMessagePayload]
  'update:view': [view: 'auto' | HttpViewMode]
  'update:split': [split: number]
  'update:tabOrder': [order: HttpMessageKind[]]
  'update:layout': [layout: ViewerLayout]
  'send-to': [targetId: string, payload: { kind: HttpMessageKind; content: string }]
  export: [format: ExportFormat, payload: { kind: HttpMessageKind; content: string }]
  'search-state': [state: { query: string; options: SearchOptions; matchCount: number; activeIndex: number }, kind: HttpMessageKind]
}>()

const { t } = useI18n()

const LAYOUTS: ViewerLayout[] = ['tabs', 'horizontal', 'vertical']

const currentLayout = ref<ViewerLayout>(props.layout)
watch(() => props.layout, v => { currentLayout.value = v })

const activeTab = ref<HttpMessageKind>(props.tabOrder[0])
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

function isEmptyPayload(payload: HttpMessagePayload | null | undefined): boolean {
  if (payload == null) return true
  const c = payload.content
  return typeof c === 'string' ? c === '' : c.length === 0
}

/** 面板共享 props 集合（三个渲染分支同源，避免参数漂移） */
function panelProps(kind: HttpMessageKind) {
  return {
    kind,
    message: messageOf(kind),
    meta: metaOf(kind),
    view: props.view,
    showLineNumbers: props.showLineNumbers,
    wordWrap: props.wordWrap,
    showWhitespace: props.showWhitespace,
    searchDefaults: props.searchDefaults,
    editable: props.editable,
    maxUndoSteps: props.maxUndoSteps,
    wheelZoom: props.wheelZoom
  }
}

function contentOf(kind: HttpMessageKind): string {
  const c = messageOf(kind)?.content
  if (c === undefined || c === null) return ''
  if (typeof c === 'string') return c
  return new TextDecoder('utf-8', { fatal: false }).decode(c)
}

function onViewChange(view: HttpViewMode): void {
  emit('update:view', view)
}

function onSendTo(kind: HttpMessageKind, targetId: string): void {
  emit('send-to', targetId, { kind, content: contentOf(kind) })
}

function onExport(kind: HttpMessageKind, format: ExportFormat): void {
  const content = contentOf(kind)
  emit('export', format, { kind, content })
  if (!props.exportDownload) return
  // 内置兜底：复制与下载可直接落地；PNG/截图类由主项目接事件实现
  if (format === 'copy') {
    void navigator.clipboard?.writeText(content)
  } else if (format === 'download') {
    downloadText(kind, content)
  }
}

function downloadText(kind: HttpMessageKind, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${kind}-${new Date().toISOString().replace(/[:.]/g, '-')}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

// ---------- 面板 ref 与快捷键 ----------

interface PanelHandle {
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
  if (props.shortcut === '') return
  if (!matchShortcut(event, props.shortcut)) return
  event.preventDefault()
  panelRefs.get(shortcutTarget())?.openSearch?.()
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
