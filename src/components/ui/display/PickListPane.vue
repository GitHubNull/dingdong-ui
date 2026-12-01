<template>
  <div class="g-picklist__pane">
    <div class="g-picklist__pane-header">
      <slot name="header">{{ title }}</slot>
    </div>
    <div v-if="showFilter" class="g-picklist__pane-filter">
      <input
        type="text"
        class="g-picklist__filter-input"
        :value="query"
        :placeholder="filterPlaceholder"
        :aria-label="filterPlaceholder"
        @input="$emit('filter-input', ($event.target as HTMLInputElement).value)"
      />
      <span class="sr-only" role="status">{{ filterAnnouncement }}</span>
    </div>
    <div class="g-picklist__pane-body">
      <ul
        ref="listEl"
        role="listbox"
        class="g-picklist__list"
        :aria-label="title ?? t('ui.pickList.listLabel')"
        :style="[listStyle as any, scrollStyle]"
        :tabindex="tabindex"
        @keydown="onKeydown"
      >
        <li
          v-for="(item, index) in items"
          :key="keyOf(item, index)"
          role="option"
          class="g-picklist__option"
          :class="{
            'g-picklist__option--selected': isSelected(item),
            'g-picklist__option--striped': striped && index % 2 === 1
          }"
          :aria-selected="isSelected(item)"
          :tabindex="autoOptionFocus && index === 0 ? 0 : -1"
          @click="$emit('option-click', { item, index, originalEvent: $event })"
          @mouseenter="focusOnHover ? ($event.target as HTMLElement).focus() : undefined"
        >
          <slot name="option" :option="item" :index="index" :selected="isSelected(item)">
            <span class="g-picklist__option-label">{{ labelOf(item) }}</span>
          </slot>
        </li>
        <li v-if="items.length === 0" class="g-picklist__empty">{{ emptyText }}</li>
      </ul>
      <div v-if="showControls" class="g-picklist__pane-controls">
        <button
          v-for="control in controls"
          :key="control.direction"
          type="button"
          class="g-picklist__control-button"
          :disabled="control.disabled"
          :aria-label="control.label"
          v-bind="{ ...buttonProps, ...control.buttonProps }"
          @click="$emit('move', { direction: control.direction, originalEvent: $event })"
        >
          <component :is="control.icon" size="16" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  RiArrowDownLine,
  RiArrowUpDoubleLine,
  RiArrowDownDoubleLine,
  RiArrowUpLine
} from '@remixicon/vue'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    title?: string
    items: any[]
    dataKey?: string | ((data: any) => any)
    isSelected: (item: any) => boolean
    query?: string
    showFilter?: boolean
    filterPlaceholder?: string
    filterMessage?: string
    emptyText?: string
    listStyle?: string | Record<string, any>
    scrollHeight?: string
    striped?: boolean
    showControls?: boolean
    controlsDisabled?: (direction: 'up' | 'top' | 'down' | 'bottom') => boolean
    tabindex?: string | number
    autoOptionFocus?: boolean
    focusOnHover?: boolean
    buttonProps?: Record<string, any>
    moveUpButtonProps?: Record<string, any>
    moveTopButtonProps?: Record<string, any>
    moveDownButtonProps?: Record<string, any>
    moveBottomButtonProps?: Record<string, any>
  }>(),
  {
    title: undefined,
    dataKey: undefined,
    query: '',
    showFilter: false,
    filterPlaceholder: undefined,
    filterMessage: undefined,
    emptyText: undefined,
    listStyle: undefined,
    scrollHeight: undefined,
    striped: false,
    showControls: false,
    controlsDisabled: undefined,
    tabindex: undefined,
    autoOptionFocus: false,
    focusOnHover: false,
    buttonProps: undefined,
    moveUpButtonProps: undefined,
    moveTopButtonProps: undefined,
    moveDownButtonProps: undefined,
    moveBottomButtonProps: undefined
  }
)

defineEmits<{
  'option-click': [payload: { item: any; index: number; originalEvent: MouseEvent }]
  'filter-input': [query: string]
  move: [payload: { direction: 'up' | 'top' | 'down' | 'bottom'; originalEvent: Event }]
}>()

const listEl = ref<HTMLElement | null>(null)

const scrollStyle = computed(() =>
  props.scrollHeight ? { maxHeight: props.scrollHeight, overflowY: 'auto' as const } : undefined
)

/** 过滤结果播报（aria-live）；filterMessage prop 模板中 {0} 替换为匹配数 */
const filterAnnouncement = computed(() => {
  if (!props.query) return ''
  const count = props.items.length
  return props.filterMessage
    ? props.filterMessage.replace('{0}', String(count))
    : t('ui.list.filterMessage', { count })
})

const controls = computed(() => [
  {
    direction: 'up' as const,
    icon: RiArrowUpLine,
    label: t('ui.orderList.moveUp'),
    buttonProps: props.moveUpButtonProps,
    disabled: props.controlsDisabled?.('up') ?? false
  },
  {
    direction: 'top' as const,
    icon: RiArrowUpDoubleLine,
    label: t('ui.orderList.moveTop'),
    buttonProps: props.moveTopButtonProps,
    disabled: props.controlsDisabled?.('top') ?? false
  },
  {
    direction: 'down' as const,
    icon: RiArrowDownLine,
    label: t('ui.orderList.moveDown'),
    buttonProps: props.moveDownButtonProps,
    disabled: props.controlsDisabled?.('down') ?? false
  },
  {
    direction: 'bottom' as const,
    icon: RiArrowDownDoubleLine,
    label: t('ui.orderList.moveBottom'),
    buttonProps: props.moveBottomButtonProps,
    disabled: props.controlsDisabled?.('bottom') ?? false
  }
])

function keyOf(item: any, index: number): string {
  if (typeof props.dataKey === 'string') return String(item?.[props.dataKey] ?? index)
  if (typeof props.dataKey === 'function') return String(props.dataKey(item))
  return String(index)
}

function labelOf(item: any): string {
  if (item !== null && typeof item === 'object') {
    return String(item.label ?? item.name ?? JSON.stringify(item))
  }
  return String(item)
}

function onKeydown(event: KeyboardEvent): void {
  const list = listEl.value
  if (!list) return
  const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'))
  const active = document.activeElement as HTMLElement | null
  const currentIndex = options.findIndex(option => option === active)
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const next = event.key === 'ArrowDown' ? Math.min(options.length - 1, currentIndex + 1) : Math.max(0, currentIndex - 1)
    options[next]?.focus()
  } else if ((event.key === 'Enter' || event.key === ' ') && currentIndex >= 0) {
    event.preventDefault()
    options[currentIndex].click()
  }
}
</script>
