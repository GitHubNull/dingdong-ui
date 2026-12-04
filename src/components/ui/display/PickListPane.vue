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
      <RiSearchLine class="g-picklist__filter-icon" size="16" aria-hidden="true" />
      <span class="sr-only" role="status">{{ filterAnnouncement }}</span>
    </div>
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
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiSearchLine } from '@remixicon/vue'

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
    tabindex?: string | number
    autoOptionFocus?: boolean
    focusOnHover?: boolean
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
    tabindex: undefined,
    autoOptionFocus: false,
    focusOnHover: false
  }
)

defineEmits<{
  'option-click': [payload: { item: any; index: number; originalEvent: MouseEvent }]
  'filter-input': [query: string]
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

<style scoped>
.g-picklist__pane {
  @apply flex flex-col flex-1 min-w-0 basis-1/2 border border-slate-300 rounded-md bg-white overflow-hidden;
}
.g-picklist__pane-header {
  @apply text-base text-slate-700;
  padding: var(--g-picklist-density-py, 8px) var(--g-picklist-density-px, 14px) var(--g-picklist-density-py, 2px);
}
.g-picklist__pane-filter {
  @apply relative;
  padding: 0 var(--g-picklist-density-px, 14px) var(--g-picklist-density-py, 8px);
}
.g-picklist__filter-input {
  @apply w-full text-sm border border-slate-300 rounded-md bg-white;
  @apply focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500;
  box-sizing: border-box;
  min-height: var(--g-picklist-density-min-height, 36px);
  padding: var(--g-picklist-density-py, 0px) 36px var(--g-picklist-density-py, 0px) var(--g-picklist-density-px, 10px);
}
.g-picklist__filter-icon {
  @apply absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none;
  right: calc(var(--g-picklist-density-px, 14px) + 6px);
}
.g-picklist__list {
  @apply flex flex-col flex-1 min-w-0 m-0 p-1 list-none overflow-y-auto focus:outline-none;
  gap: var(--g-picklist-density-gap, 2px);
}
.g-picklist__option {
  @apply flex items-center rounded text-sm text-slate-700 cursor-pointer select-none;
  gap: var(--g-picklist-density-gap, 8px);
  padding: var(--g-picklist-density-py, 4px) var(--g-picklist-density-px, 10px);
}
.g-picklist__option:hover,
.g-picklist__option:focus { @apply outline-none bg-slate-100 text-slate-900; }
.g-picklist__option--striped { @apply bg-slate-50; }
.g-picklist__option--selected,
.g-picklist__option--selected:hover { @apply bg-blue-50 text-blue-700; }
.g-picklist__option-label { @apply truncate; }
.g-picklist__empty {
  @apply text-sm text-slate-700;
  padding: var(--g-picklist-density-py, 4px) var(--g-picklist-density-px, 10px);
}
</style>
