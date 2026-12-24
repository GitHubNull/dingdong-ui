<template>
  <span
    class="g-http-view__gutter"
    :class="{
      'g-http-view__gutter--bookmarkable': bookmarkable,
      'g-http-view__gutter--bookmarked': !!bookmark
    }"
    :title="bookmarkable ? t('ui.httpViewer.bookmark.gutterHint') : undefined"
    @click.stop="onGutterClick"
    @mouseenter="onGutterHover"
    @mouseleave="emit('bookmark-leave')"
  >
    <span
      v-if="bookmark"
      class="g-http-view__gutter-flag"
      :style="{ color: resolvedColor }"
      data-testid="gutter-bookmark"
      :data-bookmark-line="lineNumber"
    >
      <component :is="resolvedIcon" size="10" />
    </span>
    <span class="g-http-view__gutter-num">{{ lineNumber }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  DEFAULT_BOOKMARK_COLOR,
  DEFAULT_BOOKMARK_ICON,
  normalizeBookmarkIcon,
  resolveBookmarkIcon
} from '../form/codeEditor/bookmarkPresets'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../types/form'

const props = withDefaults(defineProps<{
  lineNumber: number
  text: string
  bookmarkable?: boolean
  bookmark?: CodeEditorBookmark | null
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
}>(), {
  bookmarkable: false,
  bookmark: null,
  bookmarkIcon: DEFAULT_BOOKMARK_ICON,
  bookmarkColor: DEFAULT_BOOKMARK_COLOR
})

const emit = defineEmits<{
  'bookmark-click': [lineNumber: number, event: MouseEvent]
  'bookmark-hover': [lineNumber: number, event: Event]
  'bookmark-leave': []
}>()

const { t } = useI18n()

const resolvedIcon = computed<Component>(() =>
  resolveBookmarkIcon(normalizeBookmarkIcon(props.bookmark?.icon || props.bookmarkIcon))
)
const resolvedColor = computed(() => props.bookmark?.color || props.bookmarkColor || DEFAULT_BOOKMARK_COLOR)

function onGutterClick(event: MouseEvent): void {
  if (!props.bookmarkable) return
  emit('bookmark-click', props.lineNumber, event)
}

function onGutterHover(event: Event): void {
  if (props.bookmarkable && props.bookmark) emit('bookmark-hover', props.lineNumber, event)
}

</script>

<style scoped src="./GHttpView.styles.css"></style>
