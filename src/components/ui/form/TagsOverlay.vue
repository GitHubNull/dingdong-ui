<template>
  <Teleport :to="teleportTarget">
    <div
      ref="panelEl"
      class="g-inputtags-overlay"
      :class="overlayClass as any"
      :style="[overlayStyle as any, positionStyle]"
      role="listbox"
    >
      <div v-if="searchMessage" class="g-inputtags-overlay__search">{{ searchMessage }}</div>
      <ul class="g-inputtags-overlay__list" :style="scrollStyle">
        <template v-for="(group, groupIndex) in groups" :key="groupIndex">
          <li v-if="group.label !== null" class="g-inputtags-overlay__group">{{ group.label }}</li>
          <li
            v-for="item in group.options"
            :key="resolveOptionKey(item.raw, dataKey, flatIndexOf(groupIndex, item))"
            class="g-inputtags-overlay__option"
            :class="{
              'g-inputtags-overlay__option--focused': flatIndexOf(groupIndex, item) === focusedIndex,
              'g-inputtags-overlay__option--disabled': item.disabled
            }"
            role="option"
            :aria-selected="flatIndexOf(groupIndex, item) === focusedIndex"
            :aria-disabled="item.disabled"
            @mousedown.prevent="!item.disabled && $emit('select', item)"
            @mouseenter="focusOnHover && !item.disabled ? $emit('option-focus', flatIndexOf(groupIndex, item)) : undefined"
          >
            <template v-for="part in highlightPartsKeyed(item.value, query)" :key="part.key">
              <mark v-if="part.match" class="g-inputtags-overlay__highlight">{{ part.text }}</mark>
              <template v-else>{{ part.text }}</template>
            </template>
          </li>
        </template>
        <li v-if="groups.length === 0 && showEmptyMessage" class="g-inputtags-overlay__empty">{{ emptyText }}</li>
      </ul>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { highlightParts, resolveOptionKey, type SuggestionGroup, type SuggestionItem } from './inputTagsUtils'

function highlightPartsKeyed(text: string, query: string) {
  return highlightParts(text, query).map((part, key) => ({ ...part, key }))
}

const props = withDefaults(
  defineProps<{
    groups: SuggestionGroup[]
    query: string
    focusedIndex: number
    anchorEl: HTMLElement | null
    appendTo?: string | HTMLElement
    scrollHeight?: string
    overlayStyle?: string | Record<string, any>
    overlayClass?: string | string[] | Record<string, boolean>
    emptyText?: string
    searchMessage?: string
    focusOnHover?: boolean
    showEmptyMessage?: boolean
    dataKey?: string | ((option: any) => any)
  }>(),
  {
    appendTo: 'body',
    scrollHeight: '14rem',
    overlayStyle: undefined,
    overlayClass: undefined,
    emptyText: undefined,
    searchMessage: undefined,
    focusOnHover: false,
    showEmptyMessage: true,
    dataKey: undefined
  }
)

defineEmits<{
  select: [item: SuggestionItem]
  'option-focus': [index: number]
}>()

const panelEl = ref<HTMLElement | null>(null)

const teleportTarget = computed(() => props.appendTo ?? 'body')

const scrollStyle = computed(() => ({ maxHeight: props.scrollHeight, overflowY: 'auto' as const }))

// ---------- 固定定位（GTooltip 同款：getBoundingClientRect + 监听滚动/缩放） ----------
const position = ref<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 })

function updatePosition(): void {
  const rect = props.anchorEl?.getBoundingClientRect()
  if (!rect) return
  position.value = { top: rect.bottom + 4, left: rect.left, width: rect.width }
}

const positionStyle = computed(() => ({
  top: `${position.value.top}px`,
  left: `${position.value.left}px`,
  minWidth: `${position.value.width}px`
}))

onMounted(() => {
  updatePosition()
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
})

onUnmounted(() => {
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})

// ---------- 扁平索引（跨组连续编号，供键盘导航） ----------
function flatIndexOf(groupIndex: number, item: SuggestionItem): number {
  let index = 0
  for (let g = 0; g < groupIndex; g++) index += props.groups[g].options.length
  return index + props.groups[groupIndex].options.indexOf(item)
}
</script>

<style scoped src="./TagsOverlay.styles.css"></style>
