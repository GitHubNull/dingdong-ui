<template>
  <div
    v-if="palette.visible"
    :ref="setPaletteRef"
    class="g-http-hl-palette"
    :style="{ left: `${palette.left}px`, top: `${palette.top}px` }"
    data-testid="http-highlight-palette"
    role="dialog"
    :aria-label="t('ui.httpViewer.highlight.paletteTitle')"
    @mousedown.prevent.stop
    @click.stop
  >
    <div class="g-http-hl-palette__title">
      <span>{{ t('ui.httpViewer.highlight.paletteTitle') }}</span>
      <button
        type="button"
        class="g-http-hl-palette__clear-all"
        :title="t('ui.httpViewer.highlight.clearAll')"
        data-testid="http-hl-clear-all"
        @click="emit('clear-all')"
      >
        {{ t('ui.httpViewer.highlight.clearAll') }}
      </button>
    </div>
    <div class="g-http-hl-palette__row" role="group" :aria-label="t('ui.httpViewer.highlight.normal')">
      <span class="g-http-hl-palette__label">{{ t('ui.httpViewer.highlight.normal') }}</span>
      <button
        v-for="preset in NORMAL_HIGHLIGHT_PRESETS"
        :key="preset.key"
        type="button"
        class="g-http-hl-palette__swatch"
        :style="{ backgroundColor: preset.value }"
        :title="t(`ui.httpViewer.highlight.colors.${preset.key}`)"
        :aria-label="t(`ui.httpViewer.highlight.colors.${preset.key}`)"
        :data-testid="`http-hl-normal-${preset.key}`"
        @click="emit('apply-color', preset.value)"
      />
    </div>
    <div class="g-http-hl-palette__row" role="group" :aria-label="t('ui.httpViewer.highlight.fluorescent')">
      <span class="g-http-hl-palette__label">{{ t('ui.httpViewer.highlight.fluorescent') }}</span>
      <button
        v-for="preset in FLUORESCENT_HIGHLIGHT_PRESETS"
        :key="preset.key"
        type="button"
        class="g-http-hl-palette__swatch g-http-hl-palette__swatch--fluorescent"
        :style="{ backgroundColor: preset.value }"
        :title="t(`ui.httpViewer.highlight.colors.${preset.key}`)"
        :aria-label="t(`ui.httpViewer.highlight.colors.${preset.key}`)"
        :data-testid="`http-hl-fluorescent-${preset.key}`"
        @click="emit('apply-color', preset.value)"
      />
    </div>
    <div class="g-http-hl-palette__row g-http-hl-palette__row--actions">
      <label class="g-http-hl-palette__persist" :title="t('ui.httpViewer.highlight.persistHint')">
        <GSwitch
          :model-value="palette.persist"
          size="small"
          data-testid="http-hl-persist"
          @update:model-value="emit('update:persist', $event)"
        />
        <span>{{ t('ui.httpViewer.highlight.persist') }}</span>
      </label>
      <label class="g-http-hl-palette__custom" :title="t('ui.httpViewer.highlight.custom')">
        <input
          type="color"
          class="g-http-hl-palette__color-input"
          :value="customColor"
          :aria-label="t('ui.httpViewer.highlight.custom')"
          data-testid="http-hl-custom"
          @input="onCustomColor"
        />
        <span>{{ t('ui.httpViewer.highlight.custom') }}</span>
      </label>
      <button
        type="button"
        class="g-http-hl-palette__btn"
        data-testid="http-hl-clear"
        @click="emit('clear-current')"
      >
        {{ t('ui.httpViewer.highlight.clear') }}
      </button>
    </div>
  </div>

  <CodeEditorBookmarkNote
    v-if="bookmarkEditor"
    :line="bookmarkEditor.line"
    :note="bookmarkEditor.note"
    :has-bookmark="bookmarkEditor.hasBookmark"
    :icon="bookmarkEditor.icon"
    :color="bookmarkEditor.color"
    :persist="bookmarkEditor.persist"
    :default-icon="bookmarkEditor.defaultIcon"
    :default-color="bookmarkEditor.defaultColor"
    :position="bookmarkEditor.position"
    data-testid="http-bookmark-note"
    @save="(p) => emit('save-bookmark', p)"
    @remove="emit('remove-bookmark')"
    @close="emit('close-bookmark')"
  />
  <CodeEditorBookmarkTooltip
    v-if="bookmarkHover && !bookmarkEditor"
    :line="bookmarkHover.line"
    :note="bookmarkHover.note"
    :icon="bookmarkHover.icon"
    :color="bookmarkHover.color"
    :position="bookmarkHover.position"
    data-testid="http-bookmark-tooltip"
  />
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GSwitch from '../basic/GSwitch.vue'
import CodeEditorBookmarkNote from '../form/codeEditor/CodeEditorBookmarkNote.vue'
import CodeEditorBookmarkTooltip from '../form/codeEditor/CodeEditorBookmarkTooltip.vue'
import type { EditorBookmarkEditorState, BookmarkSavePayload } from '../form/codeEditor/useEditorBookmarks'
import type { BookmarkHoverState } from '../form/codeEditor/useEditorBookmarkHover'
import {
  FLUORESCENT_HIGHLIGHT_PRESETS,
  NORMAL_HIGHLIGHT_PRESETS
} from './httpUtils/httpTextHighlight'
import type { HttpHighlightPaletteState } from './composables/useHttpTextAnnotations'

const props = withDefaults(defineProps<{
  palette: HttpHighlightPaletteState
  bookmarkEditor?: EditorBookmarkEditorState | null
  bookmarkHover?: BookmarkHoverState | null
  customColor?: string
  onPaletteRef?: (el: HTMLElement | null) => void
}>(), {
  bookmarkEditor: null,
  bookmarkHover: null,
  customColor: undefined,
  onPaletteRef: undefined
})

const emit = defineEmits<{
  'apply-color': [color: string]
  'clear-current': []
  'clear-all': []
  'update:persist': [value: boolean]
  'save-bookmark': [payload: BookmarkSavePayload]
  'remove-bookmark': []
  'close-bookmark': []
}>()

const { t } = useI18n()
function setPaletteRef(el: unknown): void {
  props.onPaletteRef?.(el instanceof HTMLElement ? el : null)
}

function onCustomColor(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  if (value) emit('apply-color', value)
}
</script>

<style scoped>
.g-http-hl-palette {
  position: absolute;
  z-index: 40;
  width: 228px;
  padding: 6px 8px 7px;
  border-radius: 6px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  background: rgb(var(--c-white, 255 255 255));
  box-shadow: 0 8px 24px rgb(15 23 42 / 0.16);
  font-size: 11px;
  color: rgb(var(--c-gray-700, 55 65 81));
  user-select: none;
  /* 色板本体不拦截指针（避免压住报文文本导致后续拖选被吞），仅控件可点 */
  pointer-events: none;
}

.g-http-hl-palette :is(button, input, label) {
  pointer-events: auto;
}

.g-http-hl-palette__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  margin-bottom: 5px;
}

.g-http-hl-palette__clear-all {
  font-size: 11px;
  color: rgb(var(--c-gray-500, 107 114 128));
  cursor: pointer;
}

.g-http-hl-palette__clear-all:hover {
  color: rgb(var(--c-red-600, 220 38 38));
}

.g-http-hl-palette__row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
}

.g-http-hl-palette__label {
  width: 38px;
  flex-shrink: 0;
  color: rgb(var(--c-gray-500, 107 114 128));
}

.g-http-hl-palette__swatch {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219) / 0.9);
  cursor: pointer;
  padding: 0;
}

.g-http-hl-palette__swatch:hover {
  outline: 2px solid rgb(var(--c-blue-400, 96 165 250));
  outline-offset: 1px;
}

.g-http-hl-palette__swatch--fluorescent {
  border-radius: 2px;
}

.g-http-hl-palette__row--actions {
  justify-content: space-between;
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px solid rgb(var(--c-gray-200, 229 231 235));
}

.g-http-hl-palette__custom {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.g-http-hl-palette__persist {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.g-http-hl-palette__color-input {
  width: 20px;
  height: 18px;
  padding: 0;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 3px;
  background: transparent;
  cursor: pointer;
}

.g-http-hl-palette__btn {
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  color: rgb(var(--c-gray-700, 55 65 81));
  background: rgb(var(--c-gray-50, 249 250 251));
  cursor: pointer;
}

.g-http-hl-palette__btn:hover {
  background: rgb(var(--c-gray-100, 243 244 246));
}
</style>
