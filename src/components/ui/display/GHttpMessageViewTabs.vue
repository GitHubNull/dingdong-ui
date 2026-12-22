<template>
  <div class="g-http-view-tabs" role="tablist" data-testid="g-http-view-tabs">
    <button
      v-for="tab in tabs"
      :key="tab.name"
      type="button"
      role="tab"
      :aria-selected="activeName === tab.name"
      class="g-http-view-tabs__item"
      :class="{ 'g-http-view-tabs__item--active': activeName === tab.name }"
      :data-view="tab.name"
      @click="select(tab.name)"
    >
      {{ tab.label }}
      <span v-if="tab.auto" class="g-http-view-tabs__auto-badge">{{ t('ui.httpViewer.views.auto') }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { HttpExtraView, HttpMessageKind, HttpViewMode } from './httpUtils/httpTypes'

interface Props {
  /** 当前视图；'auto' 时激活建议视图并显示自动角标；也可为额外视图 id */
  view: string
  /** 自动模式下的建议视图 */
  suggestedView?: HttpViewMode
  /** 面板类型：请求面板无「渲染」标签（对齐参照界面） */
  kind?: HttpMessageKind
  /** 额外视图页签（追加在基础页签后） */
  extraViews?: HttpExtraView[]
}

const props = withDefaults(defineProps<Props>(), {
  suggestedView: 'raw',
  kind: 'response',
  extraViews: () => []
})

const emit = defineEmits<{
  'update:view': [view: string]
}>()

const { t } = useI18n()

const ORDER: HttpViewMode[] = ['raw', 'pretty', 'hex', 'render']

const visibleOrder = computed(() =>
  props.kind === 'request' ? ORDER.filter(v => v !== 'render') : ORDER
)

const tabs = computed(() => {
  const base = visibleOrder.value.map(name => ({
    name,
    label: t(`ui.httpViewer.views.${name}`),
    auto: props.view === 'auto' && name === props.suggestedView
  }))
  const extra = props.extraViews.map(item => ({ name: item.id, label: item.label, auto: false }))
  return [...base, ...extra]
})

const activeName = computed(() => (props.view === 'auto' ? props.suggestedView : props.view))

function select(name: string): void {
  emit('update:view', name as HttpViewMode)
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
