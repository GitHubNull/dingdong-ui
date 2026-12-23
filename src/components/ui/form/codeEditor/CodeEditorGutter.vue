<template>
  <div class="gce-gutter" @mousedown.prevent>
    <div class="gce-gutter__inner" :style="{ transform: `translateY(${-scrollTop}px)` }">
      <div
        v-for="(line, rowIndex) in renderedLines"
        :key="line"
        class="gce-gutter__row"
        :class="{
          'gce-gutter__row--active': line === activeLine,
          'gce-gutter__row--marked': bookmarkMap.has(line),
          'gce-gutter__row--with-fold': showFoldColumn
        }"
        :style="rowStyle(rowIndex, line)"
      >
        <button
          v-if="showFoldColumn"
          type="button"
          class="gce-gutter__fold"
          :class="{ 'gce-gutter__fold--collapsed': foldStates?.[line] === 'closed' }"
          :disabled="!foldStates?.[line]"
          :title="t('ui.codeEditor.foldToggle')"
          :aria-label="`${t('ui.codeEditor.foldToggle')} ${line}`"
          :data-fold-state="foldStates?.[line] || 'none'"
          @click.stop="foldStates?.[line] && emit('toggle-fold', line)"
        >
          <DdChevronDown size="11" />
        </button>
        <span class="gce-gutter__num">{{ line }}</span>
        <span
          v-if="bookmarkMap.has(line)"
          class="gce-gutter__dot"
          :title="bookmarkMap.get(line)?.note || t('ui.codeEditor.gutterBookmark')"
        ></span>
        <div class="gce-gutter__actions">
          <button
            type="button"
            class="gce-gutter__action"
            :title="t('ui.codeEditor.gutterCopy')"
            :aria-label="`${t('ui.codeEditor.gutterCopy')} ${line}`"
            @click.stop="emit('copy-line', line)"
          >
            <DdCopy size="11" />
          </button>
          <button
            type="button"
            class="gce-gutter__action"
            :class="{ 'gce-gutter__action--active': bookmarkMap.has(line) }"
            :data-bookmark-icon="bookmarkIconKey(line)"
            :style="bookmarkMap.has(line) ? { color: bookmarkColorFor(line) } : undefined"
            :title="bookmarkMap.has(line) ? t('ui.codeEditor.gutterUnbookmark') : t('ui.codeEditor.gutterBookmark')"
            :aria-label="`${bookmarkMap.has(line) ? t('ui.codeEditor.gutterUnbookmark') : t('ui.codeEditor.gutterBookmark')} ${line}`"
            @click.stop="onBookmarkClick(line, $event)"
            @mouseenter="onBookmarkHover(line, $event)"
            @mouseleave="emit('bookmark-leave')"
            @focus="onBookmarkHover(line, $event)"
            @blur="emit('bookmark-leave')"
          >
            <component :is="bookmarkIconComponent(line)" size="11" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdChevronDown, DdCopy } from '../../icon/ddCompatIcons'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import {
  DEFAULT_BOOKMARK_COLOR,
  DEFAULT_BOOKMARK_ICON,
  normalizeBookmarkIcon,
  resolveBookmarkIcon
} from './bookmarkPresets'

const props = defineProps<{
  lineCount: number
  lineHeights: number[]
  lineHeight: number
  activeLine: number
  bookmarks: CodeEditorBookmark[]
  scrollTop: number
  bookmarkIcon: CodeEditorBookmarkIcon
  bookmarkColor: string
  visibleLineNumbers?: number[]
  foldStates?: Record<number, 'open' | 'closed'>
  showFoldColumn?: boolean
}>()

const emit = defineEmits<{
  'copy-line': [line: number]
  'bookmark-click': [line: number, event: MouseEvent]
  'bookmark-hover': [line: number, event: Event]
  'bookmark-leave': []
  'toggle-fold': [line: number]
}>()

const renderedLines = computed(() => props.visibleLineNumbers ?? Array.from({ length: props.lineCount }, (_, i) => i + 1))

const { t } = useI18n()

const bookmarkMap = computed(() => {
  const map = new Map<number, CodeEditorBookmark>()
  for (const bookmark of props.bookmarks) map.set(bookmark.line, bookmark)
  return map
})

function bookmarkIconKey(line: number): CodeEditorBookmarkIcon {
  const bookmark = bookmarkMap.value.get(line)
  return normalizeBookmarkIcon(bookmark?.icon || props.bookmarkIcon || DEFAULT_BOOKMARK_ICON)
}

function bookmarkColorFor(line: number): string {
  const bookmark = bookmarkMap.value.get(line)
  return bookmark?.color || props.bookmarkColor || DEFAULT_BOOKMARK_COLOR
}

function bookmarkIconComponent(line: number): Component {
  return resolveBookmarkIcon(bookmarkIconKey(line))
}

function rowStyle(rowIndex: number, line: number): Record<string, string> {
  const style: Record<string, string> = { height: `${props.lineHeights[rowIndex] || props.lineHeight}px` }
  if (bookmarkMap.value.has(line)) style['--gce-bookmark-color'] = bookmarkColorFor(line)
  return style
}

function onBookmarkClick(line: number, event: MouseEvent): void {
  emit('bookmark-click', line, event)
}

function onBookmarkHover(line: number, event: Event): void {
  if (!bookmarkMap.value.has(line)) return
  emit('bookmark-hover', line, event)
}
</script>

<style scoped>
.gce-gutter {
  flex: none;
  position: relative;
  width: var(--gce-gutter-width);
  overflow: hidden;
  background: var(--gce-surface);
  border-right: 1px solid var(--gce-border);
  user-select: none;
}

.gce-gutter__inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: var(--gce-pad-y) 0;
  will-change: transform;
}

.gce-gutter__row {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0 4px;
  box-sizing: border-box;
}

.gce-gutter__num {
  font-family: var(--gce-font-family);
  font-size: var(--gce-gutter-font-size);
  line-height: var(--gce-line-height);
  color: var(--gce-muted);
  font-variant-numeric: tabular-nums;
}

.gce-gutter__row--active .gce-gutter__num {
  color: var(--gce-text);
  font-weight: 600;
}

.gce-gutter__row--marked .gce-gutter__num {
  color: var(--gce-bookmark-color, var(--gce-accent));
  font-weight: 600;
}

.gce-gutter__dot {
  position: absolute;
  left: 2px;
  top: calc(var(--gce-line-height) / 2 - 2px);
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: var(--gce-bookmark-color, var(--gce-accent));
}

.gce-gutter__row--with-fold {
  padding-right: 6px;
}

.gce-gutter__row--with-fold .gce-gutter__num {
  margin-left: 12px;
}

.gce-gutter__fold {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: var(--gce-line-height);
  padding: 0;
  border: none;
  background: transparent;
  color: var(--gce-muted);
  cursor: pointer;
}

.gce-gutter__fold:disabled {
  visibility: hidden;
  pointer-events: none;
}

.gce-gutter__fold svg {
  transition: transform 0.12s ease;
}

.gce-gutter__fold--collapsed svg {
  transform: rotate(-90deg);
}

.gce-gutter__fold:hover {
  color: var(--gce-text);
}

.gce-gutter__row--with-fold .gce-gutter__actions {
  left: 14px;
}

.gce-gutter__actions {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 1px;
  background: var(--gce-surface);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
}

.gce-gutter__row:hover .gce-gutter__actions,
.gce-gutter__row:focus-within .gce-gutter__actions {
  opacity: 1;
  pointer-events: auto;
}

.gce-gutter__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: var(--gce-line-height);
  padding: 0;
  border: none;
  background: transparent;
  color: var(--gce-muted);
  cursor: pointer;
}

.gce-gutter__action:hover,
.gce-gutter__action--active {
  color: var(--gce-bookmark-color, var(--gce-accent));
}
</style>
