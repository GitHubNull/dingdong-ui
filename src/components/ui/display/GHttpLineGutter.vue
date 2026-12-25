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
    <button
      v-if="copyable"
      type="button"
      class="g-http-view__copy"
      :class="{ 'g-http-view__copy--done': copied }"
      :title="t('ui.httpViewer.copyLine')"
      :aria-label="t('ui.httpViewer.copyLine')"
      data-testid="copy-line"
      @click.stop="onCopy"
    >
      <DdCheck v-if="copied" size="12" />
      <DdCopy v-else size="12" />
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdCopy } from '../icon/ddCompatIcons'
import { copyHttpText } from './httpUtils/httpClipboard'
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
  copyable?: boolean
  bookmarkable?: boolean
  bookmark?: CodeEditorBookmark | null
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
}>(), {
  copyable: true,
  bookmarkable: false,
  bookmark: null,
  bookmarkIcon: DEFAULT_BOOKMARK_ICON,
  bookmarkColor: DEFAULT_BOOKMARK_COLOR
})

const emit = defineEmits<{
  copied: [lineNumber: number, text: string]
  'bookmark-click': [lineNumber: number, event: MouseEvent]
  'bookmark-hover': [lineNumber: number, event: Event]
  'bookmark-leave': []
}>()

const { t } = useI18n()
const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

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

async function onCopy(): Promise<void> {
  const ok = await copyHttpText(props.text)
  if (!ok) return
  copied.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { copied.value = false }, 1200)
  emit('copied', props.lineNumber, props.text)
}

onUnmounted(() => clearTimeout(resetTimer))
</script>

<style scoped src="./GHttpView.styles.css"></style>
