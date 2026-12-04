<template>
  <div :class="rootClasses" :style="densityStyle" :aria-label="ariaLabel" :aria-labelledby="ariaLabelledby">
    <div class="g-orderlist__controls">
      <button
        v-for="control in controls"
        :key="control.direction"
        type="button"
        class="g-orderlist__control"
        :disabled="controlDisabled(control.direction)"
        :aria-label="control.label"
        :title="control.label"
        v-bind="controlButtonProps(control.direction)"
        @click="onMove($event, control.direction)"
      >
        <component :is="control.icon" size="18" />
      </button>
    </div>
    <div class="g-orderlist__container">
      <div v-if="$slots.header" class="g-orderlist__header">
        <slot name="header" />
      </div>
      <div v-if="filter" class="g-orderlist__filter">
        <input
          v-model="filterQuery"
          type="text"
          class="g-orderlist__filter-input"
          :placeholder="filterPlaceholder ?? t('ui.orderList.filter')"
          :aria-label="filterPlaceholder ?? t('ui.orderList.filter')"
        />
        <span class="sr-only" role="status">{{ filterAnnouncement }}</span>
      </div>
      <ul
        class="g-orderlist__list"
        @keydown="onKeydown"
        :style="[listStyle as any, { maxHeight: scrollHeight }]"
        role="listbox"
        :aria-label="listAriaLabel ?? t('ui.orderList.listLabel')"
        :tabindex="tabindex as any"
        :aria-multiselectable="true"
      >
        <li
          v-for="(item, index) in visibleItems"
          :key="String(getItemKey(item, index, dataKey))"
          class="g-orderlist__item"
          :class="{
            'g-orderlist__item--selected': isSelected(item),
            'g-orderlist__item--striped': striped && index % 2 === 1
          }"
          role="option"
          :aria-selected="isSelected(item)"
          :tabindex="autoOptionFocus && index === 0 ? 0 : -1"
          @click="onItemClick(item, $event)"
          @mouseenter="focusOnHover ? ($event.currentTarget as HTMLElement).focus() : undefined"
        >
          <slot name="option" :option="item" :index="index" :selected="isSelected(item)">
            {{ String(item) }}
          </slot>
        </li>
        <li v-if="visibleItems.length === 0" class="g-orderlist__empty">
          {{ emptyText }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  RiArrowDownDoubleLine,
  RiArrowDownSLine,
  RiArrowUpDoubleLine,
  RiArrowUpSLine
} from '@remixicon/vue'
import type { ListReorderEvent, OrderListMoveDirection, OrderListProps } from '../types'
import { useListSelection } from './composables/useListSelection'
import { useResponsiveStack } from './composables/useResponsiveStack'
import { filterList, getItemKey } from './listUtils'
import { moveSelected } from './orderListUtils'
import { useDensity } from '../../../composables/useDensity'

const { t } = useI18n()

const props = withDefaults(defineProps<OrderListProps>(), {
  modelValue: () => [],
  dataKey: undefined,
  selection: undefined,
  metaKeySelection: false,
  autoOptionFocus: false,
  focusOnHover: false,
  listStyle: undefined,
  responsive: true,
  breakpoint: '960px',
  striped: false,
  tabindex: undefined,
  scrollHeight: '14rem',
  filter: false,
  filterPlaceholder: undefined,
  filterLocale: undefined,
  filterMatchMode: 'contains',
  filterFields: undefined,
  filterMessage: undefined,
  emptyFilterMessage: undefined,
  emptyMessage: undefined,
  listAriaLabel: undefined,
  buttonProps: undefined,
  moveUpButtonProps: undefined,
  moveTopButtonProps: undefined,
  moveDownButtonProps: undefined,
  moveBottomButtonProps: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined
})

const { densityStyle } = useDensity(() => props.density, 'container', 'g-orderlist')

const emit = defineEmits<{
  'update:modelValue': [items: any[]]
  'update:selection': [items: any[]]
  reorder: [event: ListReorderEvent]
  'selection-change': [items: any[]]
}>()

const filterQuery = ref('')

const selectionState = useListSelection({
  dataKey: toRef(props, 'dataKey'),
  metaKeySelection: toRef(props, 'metaKeySelection')
})

watch(
  () => props.selection,
  value => {
    if (value !== undefined) selectionState.set(value)
  },
  { immediate: true }
)

const isSelected = selectionState.isSelected

const visibleItems = computed(() => {
  const items = props.modelValue ?? []
  if (!props.filter || !filterQuery.value) return items
  return filterList(items, {
    query: filterQuery.value,
    fields: props.filterFields?.length ? props.filterFields : [(item: any) => String(item)],
    matchMode: props.filterMatchMode,
    locale: props.filterLocale
  })
})

const emptyText = computed(() => {
  if (props.filter && filterQuery.value) return props.emptyFilterMessage ?? t('ui.empty.default')
  return props.emptyMessage ?? t('ui.orderList.empty')
})

/** 过滤结果播报（aria-live）；filterMessage prop 模板中 {0} 替换为匹配数 */
const filterAnnouncement = computed(() => {
  if (!filterQuery.value) return ''
  const count = visibleItems.value.length
  return props.filterMessage
    ? props.filterMessage.replace('{0}', String(count))
    : t('ui.list.filterMessage', { count })
})

const { stacked } = useResponsiveStack(toRef(props, 'responsive'), toRef(props, 'breakpoint'))

const rootClasses = computed(() => [
  'g-orderlist',
  { 'g-orderlist--striped': props.striped, 'g-orderlist--stacked': stacked.value }
])

const controls: { direction: OrderListMoveDirection; icon: any; label: string }[] = [
  { direction: 'up', icon: RiArrowUpSLine, label: t('ui.orderList.moveUp') },
  { direction: 'top', icon: RiArrowUpDoubleLine, label: t('ui.orderList.moveTop') },
  { direction: 'down', icon: RiArrowDownSLine, label: t('ui.orderList.moveDown') },
  { direction: 'bottom', icon: RiArrowDownDoubleLine, label: t('ui.orderList.moveBottom') }
]

function controlButtonProps(direction: OrderListMoveDirection): Record<string, any> {
  const specific = {
    up: props.moveUpButtonProps,
    top: props.moveTopButtonProps,
    down: props.moveDownButtonProps,
    bottom: props.moveBottomButtonProps
  }[direction]
  return { ...props.buttonProps, ...specific }
}

function controlDisabled(direction: OrderListMoveDirection): boolean {
  const items = props.modelValue ?? []
  const selected = selectionState.selected.value
  if (selected.length === 0 || items.length === 0) return true
  const { moved } = moveSelected(items, selected, props.dataKey, direction)
  return !moved
}

function onMove(event: MouseEvent, direction: OrderListMoveDirection): void {
  const items = props.modelValue ?? []
  const { items: next, moved } = moveSelected(items, selectionState.selected.value, props.dataKey, direction)
  if (!moved) return
  emit('update:modelValue', next)
  emit('reorder', { originalEvent: event, items: next, direction })
}

function onKeydown(event: KeyboardEvent): void {
  const list = event.currentTarget as HTMLElement
  const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'))
  const index = options.indexOf(document.activeElement as HTMLElement)
  if (event.target !== list && event.target !== options[index]) return
  const targets: Record<string, number> = { ArrowDown: Math.min(options.length - 1, index + 1), ArrowUp: Math.max(0, index - 1), Home: 0, End: options.length - 1 }
  const target = targets[event.key]
  if (target !== undefined) {
    event.preventDefault()
    options[target]?.focus()
  } else if ((event.key === ' ' || event.key === 'Enter') && index >= 0) {
    event.preventDefault()
    options[index].click()
  }
}

function onItemClick(item: any, event: MouseEvent): void {
  selectionState.toggle(item, event, props.modelValue ?? [])
  emit('update:selection', [...selectionState.selected.value])
  emit('selection-change', [...selectionState.selected.value])
}
</script>

<style scoped src="./GOrderList.styles.css"></style>
