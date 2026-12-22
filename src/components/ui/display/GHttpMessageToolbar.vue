<template>
  <div class="g-http-toolbar" data-testid="g-http-toolbar">
    <!-- 发送到 -->
    <GDropdown v-if="sendTargets.length > 0" trigger="click" placement="bottom-end" :arrow="false">
      <template #trigger>
        <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.toolbar.sendTo')" :aria-label="t('ui.httpViewer.toolbar.sendTo')" data-testid="send-to-btn">
          <DdSend size="15" />
        </button>
      </template>
      <div class="g-http-toolbar__menu">
        <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.toolbar.sendTo') }}</div>
        <button
          v-for="target in sendTargets"
          :key="target.id"
          type="button"
          class="g-http-toolbar__menu-item"
          :data-target="target.id"
          @click="emit('send-to', target.id)"
        >
          <component :is="iconOf(target)" v-if="iconOf(target)" size="14" class="g-http-toolbar__menu-icon" />
          <span>{{ target.label }}</span>
        </button>
      </div>
    </GDropdown>

    <!-- 视图选项 -->
    <GDropdown trigger="click" placement="bottom-end" :arrow="false">
      <template #trigger>
        <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.toolbar.view')" :aria-label="t('ui.httpViewer.toolbar.view')" data-testid="view-options-btn">
          <DdEye size="15" />
        </button>
      </template>
      <div class="g-http-toolbar__menu">
        <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.toolbar.view') }}</div>
        <button
          v-for="item in VIEW_ITEMS"
          :key="item.key"
          type="button"
          class="g-http-toolbar__menu-item"
          :data-testid="item.testid"
          @click="toggleViewOption(item.key)"
        >
          <component :is="item.icon" size="14" class="g-http-toolbar__menu-icon" />
          <span>{{ t(item.labelKey) }}</span>
          <DdCheck v-if="state[item.key]" size="13" class="g-http-toolbar__check" data-testid="check" />
        </button>
        <template v-if="!fontSettings">
          <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.toolbar.viewFontSettings') }}</div>
          <button
            v-for="size in FONT_SIZES"
            :key="size"
            type="button"
            class="g-http-toolbar__menu-item"
            :class="{ 'g-http-toolbar__menu-item--active': state.fontSize === size }"
            :data-font-size="size"
            @click="state.fontSize = size"
          >
            <DdFontSize size="14" class="g-http-toolbar__menu-icon" />
            <span>{{ size }}px</span>
            <DdCheck v-if="state.fontSize === size" size="13" class="g-http-toolbar__check" />
          </button>
        </template>
        <button
          v-if="fontSettings"
          type="button"
          class="g-http-toolbar__menu-item"
          data-testid="open-font-settings"
          @click="emit('open-font-settings')"
        >
          <DdQuill size="14" class="g-http-toolbar__menu-icon" />
          <span>{{ t('ui.httpViewer.toolbar.fontSettings') }}</span>
        </button>
      </div>
    </GDropdown>

    <!-- 导出 -->
    <GDropdown trigger="click" placement="bottom-end" :arrow="false">
      <template #trigger>
        <button type="button" class="g-http-toolbar__btn" :title="t('ui.httpViewer.toolbar.export')" :aria-label="t('ui.httpViewer.toolbar.export')" data-testid="export-btn">
          <DdDownload size="15" />
        </button>
      </template>
      <div class="g-http-toolbar__menu">
        <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.toolbar.export') }}</div>
        <button
          v-for="item in EXPORT_ITEMS"
          :key="item.format"
          type="button"
          class="g-http-toolbar__menu-item"
          :data-export="item.format"
          @click="emit('export', item.format)"
        >
          <component :is="item.icon" size="14" class="g-http-toolbar__menu-icon" />
          <span>{{ t(item.labelKey) }}</span>
        </button>
      </div>
    </GDropdown>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdCopy, DdDownload, DdEye, DdFontSize, DdImage, DdListOrdered, DdParagraph, DdQuill, DdSend, DdTextWrap } from '../icon/ddCompatIcons'
import GDropdown from '../feedback/GDropdown.vue'
import { ddIconComponent } from '../icon/ddIconComponent'
import { HTTP_VIEWER_STATE_KEY, type HttpViewerState } from './composables/useHttpViewerState'
import { FONT_SIZES } from './httpUtils/httpFontSizes'
import type { HttpFontSettings } from './httpUtils/httpTypes'

export interface SendTarget {
  id: string
  label: string
  icon?: Component
}

export type ExportFormat =
  | 'visiblePng'
  | 'copyVisible'
  | 'fullPng'
  | 'copyFull'
  | 'copy'
  | 'download'

interface Props {
  /** 缺省为内置三项目标（编解码器/比较左/比较右）；显式传 [] 隐藏发送到菜单 */
  sendTargets?: SendTarget[]
  /** 容器级使用时传入活动面板状态；缺省从面板 inject */
  state?: HttpViewerState
  /** 提供字体设置（外部字体对话框）时在视图菜单追加「字体设置」入口 */
  fontSettings?: HttpFontSettings | null
}

const props = withDefaults(defineProps<Props>(), {
  sendTargets: undefined,
  state: undefined,
  fontSettings: null
})

const emit = defineEmits<{
  'send-to': [targetId: string]
  export: [format: ExportFormat]
  'open-font-settings': []
}>()

const { t } = useI18n()
const injected = inject(HTTP_VIEWER_STATE_KEY, null)
const state = computed<HttpViewerState>(() => {
  const s = props.state ?? injected
  if (!s) throw new Error('GHttpMessageToolbar 需要面板状态（inject 或 state prop）')
  return s
})

type ViewOptionKey = 'showWhitespace' | 'wordWrap' | 'showLineNumbers'

const VIEW_ITEMS: Array<{ key: ViewOptionKey; labelKey: string; testid: string; icon: Component }> = [
  { key: 'showWhitespace', labelKey: 'ui.httpViewer.toolbar.viewWhitespace', testid: 'toggle-whitespace', icon: DdParagraph },
  { key: 'wordWrap', labelKey: 'ui.httpViewer.toolbar.viewWordWrap', testid: 'toggle-wordwrap', icon: DdTextWrap },
  { key: 'showLineNumbers', labelKey: 'ui.httpViewer.toolbar.viewLineNumbers', testid: 'toggle-linenumbers', icon: DdListOrdered }
]

function toggleViewOption(key: ViewOptionKey): void {
  state.value[key] = !state.value[key]
}

const DEFAULT_TARGETS = computed<SendTarget[]>(() => [
  { id: 'decoder', label: t('ui.httpViewer.toolbar.sendToDecoder'), icon: ddIconComponent('dd-decoder') },
  { id: 'comparer-left', label: t('ui.httpViewer.toolbar.sendToComparerLeft'), icon: ddIconComponent('dd-comparer') },
  { id: 'comparer-right', label: t('ui.httpViewer.toolbar.sendToComparerRight'), icon: ddIconComponent('dd-comparer') }
])

const sendTargets = computed(() => props.sendTargets ?? DEFAULT_TARGETS.value)

const targetIcons = computed(() => new Map(sendTargets.value.map(tg => [tg.id, tg.icon])))

function iconOf(target: SendTarget): Component | undefined {
  return targetIcons.value.get(target.id)
}

const EXPORT_ITEMS: Array<{ format: ExportFormat; labelKey: string; icon: Component }> = [
  { format: 'visiblePng', labelKey: 'ui.httpViewer.toolbar.exportVisiblePng', icon: DdImage },
  { format: 'copyVisible', labelKey: 'ui.httpViewer.toolbar.exportCopyVisible', icon: DdCopy },
  { format: 'fullPng', labelKey: 'ui.httpViewer.toolbar.exportFullPng', icon: DdImage },
  { format: 'copyFull', labelKey: 'ui.httpViewer.toolbar.exportCopyFull', icon: DdCopy },
  { format: 'copy', labelKey: 'ui.httpViewer.toolbar.exportCopy', icon: DdCopy },
  { format: 'download', labelKey: 'ui.httpViewer.toolbar.exportDownload', icon: DdDownload }
]
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
