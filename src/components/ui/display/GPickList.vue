<template>
  <div class="g-picklist" :class="{ 'g-picklist--responsive': responsive !== false, 'g-picklist--stacked': stacked }">
    <!-- 来源面板 -->
    <PickListPane
      :title="t('ui.pickList.sourceTitle')"
      :items="visibleSource"
      :data-key="dataKey"
      :is-selected="sourceSelection.isSelected"
      :query="sourceQuery"
      :show-filter="showSourceFilter"
      :filter-placeholder="sourceFilterPlaceholder ?? t('ui.pickList.filterSource')"
      :filter-message="filterMessage"
      :empty-text="sourceEmptyText"
      :list-style="listStyle"
      :scroll-height="scrollHeight"
      :striped="striped"
      :show-controls="showSourceControls"
      :controls-disabled="direction => paneMoveDisabled(sourceItems, sourceSelection.selected.value, direction)"
      :tabindex="tabindex"
      :auto-option-focus="autoOptionFocus"
      :focus-on-hover="focusOnHover"
      :button-props="buttonProps"
      :move-up-button-props="moveUpButtonProps"
      :move-top-button-props="moveTopButtonProps"
      :move-down-button-props="moveDownButtonProps"
      :move-bottom-button-props="moveBottomButtonProps"
      @option-click="onOptionClick(sourceSelection, visibleSource, $event)"
      @filter-input="sourceQuery = $event"
      @move="onPaneMove('source', $event)"
    >
      <template v-if="$slots.sourceheader" #header>
        <slot name="sourceheader" />
      </template>
      <template v-if="$slots.option" #option="scope">
        <slot name="option" v-bind="scope" />
      </template>
    </PickListPane>

    <!-- 转移控制 -->
    <div class="g-picklist__transfer">
      <button
        v-for="control in transferControls"
        :key="control.event"
        type="button"
        class="g-picklist__control-button"
        :disabled="control.disabled"
        :aria-label="control.label"
        v-bind="{ ...buttonProps, ...control.buttonProps }"
        @click="control.action($event)"
      >
        <component :is="control.icon" size="16" />
      </button>
    </div>

    <!-- 目标面板 -->
    <PickListPane
      :title="t('ui.pickList.targetTitle')"
      :items="visibleTarget"
      :data-key="dataKey"
      :is-selected="targetSelection.isSelected"
      :query="targetQuery"
      :show-filter="showTargetFilter"
      :filter-placeholder="targetFilterPlaceholder ?? t('ui.pickList.filterTarget')"
      :filter-message="filterMessage"
      :empty-text="targetEmptyText"
      :list-style="listStyle"
      :scroll-height="scrollHeight"
      :striped="striped"
      :show-controls="showTargetControls"
      :controls-disabled="direction => paneMoveDisabled(targetItems, targetSelection.selected.value, direction)"
      :tabindex="tabindex"
      :auto-option-focus="autoOptionFocus"
      :focus-on-hover="focusOnHover"
      :button-props="buttonProps"
      :move-up-button-props="moveUpButtonProps"
      :move-top-button-props="moveTopButtonProps"
      :move-down-button-props="moveDownButtonProps"
      :move-bottom-button-props="moveBottomButtonProps"
      @option-click="onOptionClick(targetSelection, visibleTarget, $event)"
      @filter-input="targetQuery = $event"
      @move="onPaneMove('target', $event)"
    >
      <template v-if="$slots.targetheader" #header>
        <slot name="targetheader" />
      </template>
      <template v-if="$slots.option" #option="scope">
        <slot name="option" v-bind="scope" />
      </template>
    </PickListPane>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  RiArrowLeftDoubleLine,
  RiArrowLeftLine,
  RiArrowRightDoubleLine,
  RiArrowRightLine
} from '@remixicon/vue'
import PickListPane from './PickListPane.vue'
import { useListSelection } from './composables/useListSelection'
import { useResponsiveStack } from './composables/useResponsiveStack'
import { filterList, selectionKey } from './listUtils'
import { moveSelected } from './orderListUtils'
import type { OrderListMoveDirection, PickListProps } from '../types'

const { t } = useI18n()

const props = withDefaults(defineProps<PickListProps>(), {
  modelValue: undefined,
  selection: undefined,
  dataKey: undefined,
  metaKeySelection: true,
  autoOptionFocus: false,
  focusOnHover: false,
  listStyle: undefined,
  responsive: true,
  breakpoint: '960px',
  scrollHeight: '14rem',
  filterBy: undefined,
  filterLocale: undefined,
  filterMatchMode: 'contains',
  showSourceFilter: false,
  showTargetFilter: false,
  sourceFilterPlaceholder: undefined,
  targetFilterPlaceholder: undefined,
  filterMessage: undefined,
  emptyFilterMessage: undefined,
  emptyMessage: undefined,
  striped: false,
  showSourceControls: true,
  showTargetControls: true,
  buttonProps: undefined,
  moveUpButtonProps: undefined,
  moveTopButtonProps: undefined,
  moveDownButtonProps: undefined,
  moveBottomButtonProps: undefined,
  moveToTargetProps: undefined,
  moveAllToTargetProps: undefined,
  moveToSourceProps: undefined,
  moveAllToSourceProps: undefined,
  tabindex: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: any[][]]
  'update:selection': [value: any[][]]
  'selection-change': [value: any[][]]
  'move-to-target': [event: any]
  'move-all-to-target': [event: any]
  'move-to-source': [event: any]
  'move-all-to-source': [event: any]
  'move-up': [event: any]
  'move-top': [event: any]
  'move-down': [event: any]
  'move-bottom': [event: any]
}>()

const emitAny = (event: string, ...args: any[]) => (emit as any)(event, ...args)

// ---------- 响应式堆叠（matchMedia 断点） ----------
const { stacked } = useResponsiveStack(toRef(props, 'responsive'), toRef(props, 'breakpoint'))

// ---------- 列表镜像 ----------
const sourceItems = ref<any[]>([])
const targetItems = ref<any[]>([])

watch(
  () => props.modelValue,
  value => {
    sourceItems.value = [...(value?.[0] ?? [])]
    targetItems.value = [...(value?.[1] ?? [])]
  },
  { immediate: true, deep: true }
)

// ---------- 选择 ----------
const sourceSelection = useListSelection({
  dataKey: () => props.dataKey,
  metaKeySelection: () => props.metaKeySelection
})
const targetSelection = useListSelection({
  dataKey: () => props.dataKey,
  metaKeySelection: () => props.metaKeySelection
})

watch(
  () => props.selection,
  value => {
    sourceSelection.set(value?.[0] ?? [])
    targetSelection.set(value?.[1] ?? [])
  },
  { immediate: true, deep: true }
)

function emitSelection(): void {
  const value = [[...sourceSelection.selected.value], [...targetSelection.selected.value]]
  emit('update:selection', value)
  emit('selection-change', value)
}

function onOptionClick(
  api: ReturnType<typeof useListSelection>,
  visible: any[],
  payload: { item: any; index: number; originalEvent: MouseEvent }
): void {
  api.toggle(payload.item, payload.originalEvent, visible)
  emitSelection()
}

// ---------- 过滤 ----------
const sourceQuery = ref('')
const targetQuery = ref('')

const filterFields = computed(() => {
  if (!props.filterBy) return [(item: any) => (typeof item === 'object' ? (item?.label ?? item?.name ?? '') : String(item))]
  return Array.isArray(props.filterBy) ? props.filterBy : [props.filterBy]
})

const visibleSource = computed(() =>
  filterList(sourceItems.value, {
    query: sourceQuery.value,
    fields: filterFields.value,
    matchMode: props.filterMatchMode,
    locale: props.filterLocale
  })
)

const visibleTarget = computed(() =>
  filterList(targetItems.value, {
    query: targetQuery.value,
    fields: filterFields.value,
    matchMode: props.filterMatchMode,
    locale: props.filterLocale
  })
)

const sourceEmptyText = computed(() =>
  sourceQuery.value ? (props.emptyFilterMessage ?? props.emptyMessage ?? t('ui.pickList.empty')) : (props.emptyMessage ?? t('ui.pickList.empty'))
)
const targetEmptyText = computed(() =>
  targetQuery.value ? (props.emptyFilterMessage ?? props.emptyMessage ?? t('ui.pickList.empty')) : (props.emptyMessage ?? t('ui.pickList.empty'))
)

// ---------- 转移 ----------
function commitLists(nextSource: any[], nextTarget: any[]): void {
  sourceItems.value = nextSource
  targetItems.value = nextTarget
  emit('update:modelValue', [[...nextSource], [...nextTarget]])
}

function containsItem(list: any[], item: any): boolean {
  const key = selectionKey(item, props.dataKey)
  return list.some(entry => selectionKey(entry, props.dataKey) === key)
}

function transfer(items: any[], from: 'source' | 'target', originalEvent: Event, eventName: string): void {
  if (items.length === 0) return
  const movingToTarget = from === 'source'
  const nextSource = movingToTarget
    ? sourceItems.value.filter(item => !containsItem(items, item))
    : [...sourceItems.value, ...items]
  const nextTarget = movingToTarget
    ? [...targetItems.value, ...items]
    : targetItems.value.filter(item => !containsItem(items, item))
  commitLists(nextSource, nextTarget)
  if (movingToTarget) sourceSelection.clear()
  else targetSelection.clear()
  emitSelection()
  emitAny(eventName, { originalEvent, items: [...items] })
}

// ---------- 面板内重排 ----------
function paneMoveDisabled(list: any[], selected: any[], direction: OrderListMoveDirection): boolean {
  if (selected.length === 0) return true
  return !moveSelected(list, selected, props.dataKey, direction).moved
}

function onPaneMove(side: 'source' | 'target', payload: { direction: OrderListMoveDirection; originalEvent: Event }): void {
  const list = side === 'source' ? sourceItems.value : targetItems.value
  const api = side === 'source' ? sourceSelection : targetSelection
  const result = moveSelected(list, api.selected.value, props.dataKey, payload.direction)
  if (!result.moved) return
  if (side === 'source') commitLists(result.items, targetItems.value)
  else commitLists(sourceItems.value, result.items)
  const eventName = { up: 'move-up', top: 'move-top', down: 'move-down', bottom: 'move-bottom' }[payload.direction]
  emitAny(eventName, { originalEvent: payload.originalEvent, items: [...api.selected.value] })
}

const transferControls = computed(() => [
  {
    event: 'move-all-to-source',
    icon: RiArrowLeftDoubleLine,
    label: t('ui.pickList.moveAllToSource'),
    buttonProps: props.moveAllToSourceProps,
    disabled: targetItems.value.length === 0,
    action: (event: Event) => transfer([...targetItems.value], 'target', event, 'move-all-to-source')
  },
  {
    event: 'move-to-source',
    icon: RiArrowLeftLine,
    label: t('ui.pickList.moveToSource'),
    buttonProps: props.moveToSourceProps,
    disabled: targetSelection.selected.value.length === 0,
    action: (event: Event) => transfer([...targetSelection.selected.value], 'target', event, 'move-to-source')
  },
  {
    event: 'move-to-target',
    icon: RiArrowRightLine,
    label: t('ui.pickList.moveToTarget'),
    buttonProps: props.moveToTargetProps,
    disabled: sourceSelection.selected.value.length === 0,
    action: (event: Event) => transfer([...sourceSelection.selected.value], 'source', event, 'move-to-target')
  },
  {
    event: 'move-all-to-target',
    icon: RiArrowRightDoubleLine,
    label: t('ui.pickList.moveAllToTarget'),
    buttonProps: props.moveAllToTargetProps,
    disabled: sourceItems.value.length === 0,
    action: (event: Event) => transfer([...sourceItems.value], 'source', event, 'move-all-to-target')
  }
])
</script>

<style scoped src="./GPickList.styles.css"></style>
