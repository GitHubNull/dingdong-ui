<template>
  <div class="g-http-tab-header" role="tablist" data-testid="g-http-tab-header">
    <div
      v-for="key in order"
      :key="key"
      class="g-http-tab-header__tab"
      :class="{
        'g-http-tab-header__tab--active': key === modelValue,
        'g-http-tab-header__tab--dragging': key === draggingKey
      }"
      role="tab"
      :aria-selected="key === modelValue"
      tabindex="0"
      :data-tab-key="key"
      @mousedown="onTabMousedown($event, key)"
      @click="select(key)"
      @keydown.left.prevent="moveTab(key, -1)"
      @keydown.right.prevent="moveTab(key, 1)"
      @keydown.enter.prevent="select(key)"
    >
      <DdSend v-if="key === 'request'" size="14" class="g-http-tab-header__icon" />
      <DdDownload v-else size="14" class="g-http-tab-header__icon" />
      <span class="g-http-tab-header__label">{{ labelOf(key) }}</span>
      <span v-if="badgeOf(key)" class="g-http-tab-header__badge">{{ badgeOf(key) }}</span>
      <span v-for="badge in badgesOf(key)" :key="badge" class="g-http-tab-header__meta-badge">{{ badge }}</span>
    </div>
    <div class="g-http-tab-header__status" data-testid="tab-status">
      <span class="g-http-tab-header__status-sep">---</span>
      <span class="g-http-tab-header__status-text">{{ statusText }}</span>
      <span class="g-http-tab-header__protocol">{{ protocolOf(modelValue) || defaultProtocol }}</span>
    </div>
    <div class="g-http-tab-header__trailing">
      <slot name="trailing" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, toRef, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdDownload, DdSend } from '../icon/ddCompatIcons'
import { useTabDragReorder } from './composables/useTabDragReorder'
import type { HttpMessageKind, HttpMessageMeta } from './httpUtils/httpTypes'

interface Props {
  modelValue: HttpMessageKind
  order: HttpMessageKind[]
  requestMeta?: HttpMessageMeta
  responseMeta?: HttpMessageMeta
  /** 对应面板是否无数据（状态区显示「未选择请求」类文案） */
  requestEmpty?: boolean
  responseEmpty?: boolean
  defaultProtocol?: string
}

const props = withDefaults(defineProps<Props>(), {
  requestMeta: undefined,
  responseMeta: undefined,
  requestEmpty: false,
  responseEmpty: false,
  defaultProtocol: 'HTTP/1.1'
})

const emit = defineEmits<{
  'update:modelValue': [kind: HttpMessageKind]
  'update:order': [order: HttpMessageKind[]]
}>()

const { t } = useI18n()

const orderRef = toRef(props, 'order') as unknown as Ref<string[]>
const { draggingKey, onTabMousedown, moveTab, cleanup } = useTabDragReorder({
  order: orderRef,
  onReorder: next => emit('update:order', next as HttpMessageKind[])
})

onUnmounted(cleanup)

const metas = computed(() => ({
  request: props.requestMeta,
  response: props.responseMeta
}))

function labelOf(key: string): string {
  return key === 'request' ? t('ui.httpViewer.request') : t('ui.httpViewer.response')
}

function badgeOf(key: string): string {
  const meta = metas.value[key as HttpMessageKind]
  if (!meta) return ''
  if (key === 'request') return meta.method ?? ''
  return meta.status !== undefined ? String(meta.status) : ''
}

function badgesOf(key: string): string[] {
  return metas.value[key as HttpMessageKind]?.badges ?? []
}

function protocolOf(key: string): string {
  const meta = metas.value[key as HttpMessageKind]
  return meta?.protocol ?? ''
}

const statusText = computed(() => {
  const empty = props.modelValue === 'request' ? props.requestEmpty : props.responseEmpty
  if (empty) {
    return props.modelValue === 'request' ? t('ui.httpViewer.noRequestSelected') : t('ui.httpViewer.emptyResponse')
  }
  const meta = metas.value[props.modelValue]
  if (!meta) return ''
  if (props.modelValue === 'request') {
    return [meta.method, meta.url].filter(Boolean).join(' ')
  }
  return [meta.status, meta.statusText].filter(v => v !== undefined && v !== '').join(' ')
})

function select(key: string): void {
  emit('update:modelValue', key as HttpMessageKind)
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
