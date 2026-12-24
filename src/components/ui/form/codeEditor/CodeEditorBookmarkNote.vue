<template>
  <div
    ref="rootRef"
    class="gce-bookmark-note"
    :style="{ left: `${position.left}px`, top: `${position.top}px` }"
    @keydown="onKeydown"
  >
    <div class="gce-bookmark-note__title">
      <span class="gce-bookmark-note__preview" :style="{ color: draftColor }">
        <component :is="previewIcon" size="14" />
      </span>
      <span>{{ t('ui.codeEditor.bookmarkTitle', { line }) }}</span>
    </div>
    <input
      ref="inputRef"
      v-model="draft"
      type="text"
      class="gce-bookmark-note__input"
      :placeholder="t('ui.codeEditor.bookmarkPlaceholder')"
      maxlength="200"
    />
    <div class="gce-bookmark-note__config">
      <div class="gce-bookmark-note__icons" role="group" :aria-label="t('ui.codeEditor.bookmarkIcon')">
        <button
          v-for="key in BOOKMARK_ICON_KEYS"
          :key="key"
          type="button"
          class="gce-bookmark-note__icon-btn"
          :class="{ 'gce-bookmark-note__icon-btn--active': draftIcon === key }"
          :title="`${t('ui.codeEditor.bookmarkIcon')} ${key}`"
          :aria-label="`${t('ui.codeEditor.bookmarkIcon')} ${key}`"
          :aria-pressed="draftIcon === key"
          @click="draftIcon = key"
        >
          <component :is="resolveBookmarkIcon(key)" size="13" />
        </button>
      </div>
      <div class="gce-bookmark-note__colors" role="group" :aria-label="t('ui.codeEditor.bookmarkColor')">
        <button
          v-for="preset in BOOKMARK_COLORS"
          :key="preset.key"
          type="button"
          class="gce-bookmark-note__color-btn"
          :class="{ 'gce-bookmark-note__color-btn--active': draftColor === preset.value }"
          :style="{ '--gce-swatch': preset.value }"
          :title="`${t('ui.codeEditor.bookmarkColor')} ${preset.key}`"
          :aria-label="`${t('ui.codeEditor.bookmarkColor')} ${preset.key}`"
          :aria-pressed="draftColor === preset.value"
          @click="draftColor = preset.value"
        ></button>
      </div>
    </div>
    <div class="gce-bookmark-note__persist">
      <label class="gce-bookmark-note__persist-label" :title="t('ui.codeEditor.bookmarkPersistHint')">
        <GSwitch v-model="draftPersist" size="small" data-testid="gce-bookmark-persist" />
        <span>{{ t('ui.codeEditor.bookmarkPersist') }}</span>
      </label>
    </div>
    <div class="gce-bookmark-note__actions">
      <button type="button" class="gce-bookmark-note__btn gce-bookmark-note__btn--primary" @click="save">
        {{ t('ui.codeEditor.bookmarkSave') }}
      </button>
      <button
        v-if="hasBookmark"
        type="button"
        class="gce-bookmark-note__btn gce-bookmark-note__btn--danger"
        @click="emit('remove')"
      >
        {{ t('ui.codeEditor.bookmarkRemove') }}
      </button>
      <button type="button" class="gce-bookmark-note__btn" @click="emit('close')">
        {{ t('ui.codeEditor.bookmarkCancel') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GSwitch from '../../basic/GSwitch.vue'
import type { CodeEditorBookmarkIcon } from '../../types/form'
import {
  BOOKMARK_COLORS,
  BOOKMARK_ICON_KEYS,
  DEFAULT_BOOKMARK_COLOR,
  DEFAULT_BOOKMARK_ICON,
  resolveBookmarkIcon
} from './bookmarkPresets'

interface BookmarkNoteSavePayload {
  note: string
  icon?: CodeEditorBookmarkIcon
  color?: string
  persist?: boolean
}

const props = withDefaults(defineProps<{
  line: number
  note: string
  hasBookmark: boolean
  icon?: CodeEditorBookmarkIcon
  color?: string
  /** 永久标记开关初值（会话级记忆由上游注入） */
  persist?: boolean
  defaultIcon: CodeEditorBookmarkIcon
  defaultColor: string
  position: { left: number; top: number }
}>(), {
  persist: false
})

const emit = defineEmits<{
  save: [payload: BookmarkNoteSavePayload]
  remove: []
  close: []
}>()

const { t } = useI18n()
const draft = ref(props.note)
const draftIcon = ref<CodeEditorBookmarkIcon>(props.icon || props.defaultIcon || DEFAULT_BOOKMARK_ICON)
const draftColor = ref(props.color || props.defaultColor || DEFAULT_BOOKMARK_COLOR)
const draftPersist = ref(props.persist)
const previewIcon = computed(() => resolveBookmarkIcon(draftIcon.value))
const rootRef = ref<HTMLElement>()
const inputRef = ref<HTMLInputElement>()

function save(): void {
  const payload: BookmarkNoteSavePayload = { note: draft.value.trim(), persist: draftPersist.value }
  if (draftIcon.value !== props.defaultIcon) payload.icon = draftIcon.value
  if (draftColor.value !== props.defaultColor) payload.color = draftColor.value
  emit('save', payload)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    save()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
}

function onPointerDown(event: PointerEvent): void {
  if (!rootRef.value) return
  const target = event.target
  if (!(target instanceof Node) || !rootRef.value.contains(target)) emit('close')
}

onMounted(() => {
  void nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
  window.addEventListener('pointerdown', onPointerDown, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onPointerDown, true)
})
</script>

<style scoped>
.gce-bookmark-note {
  position: absolute;
  z-index: 40;
  width: 236px;
  padding: 8px;
  border: 1px solid var(--gce-border);
  border-radius: 8px;
  background: var(--gce-bg);
  color: var(--gce-text);
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.14);
  font-size: 12px;
}

.gce-bookmark-note__title {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 6px;
  font-weight: 600;
}

.gce-bookmark-note__preview {
  display: inline-flex;
  align-items: center;
}

.gce-bookmark-note__input {
  width: 100%;
  box-sizing: border-box;
  padding: 4px 6px;
  border: 1px solid var(--gce-border);
  border-radius: 6px;
  background: var(--gce-bg);
  color: var(--gce-text);
  font-size: 12px;
  outline: none;
}

.gce-bookmark-note__input:focus {
  border-color: var(--gce-accent);
}

.gce-bookmark-note__config {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 7px;
}

.gce-bookmark-note__icons,
.gce-bookmark-note__colors {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px;
}

.gce-bookmark-note__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: var(--gce-muted);
  cursor: pointer;
}

.gce-bookmark-note__icon-btn:hover {
  color: var(--gce-text);
  background: var(--gce-surface);
}

.gce-bookmark-note__icon-btn--active {
  border-color: var(--gce-accent);
  background: var(--gce-menu-active-bg);
  color: var(--gce-accent);
}

.gce-bookmark-note__color-btn {
  width: 14px;
  height: 14px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 999px;
  background: var(--gce-swatch);
  cursor: pointer;
}

.gce-bookmark-note__color-btn--active {
  border-color: var(--gce-bg);
  box-shadow: 0 0 0 1px var(--gce-accent);
}

.gce-bookmark-note__persist {
  margin-top: 7px;
}

.gce-bookmark-note__persist-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.gce-bookmark-note__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.gce-bookmark-note__btn {
  padding: 3px 8px;
  border: 1px solid var(--gce-border);
  border-radius: 6px;
  background: transparent;
  color: var(--gce-text);
  font-size: 12px;
  cursor: pointer;
}

.gce-bookmark-note__btn:hover {
  border-color: var(--gce-accent);
  color: var(--gce-accent);
}

.gce-bookmark-note__btn--primary {
  border-color: var(--gce-accent);
  background: var(--gce-accent);
  color: rgb(var(--c-white, 255 255 255));
}

.gce-bookmark-note__btn--primary:hover {
  color: rgb(var(--c-white, 255 255 255));
  opacity: 0.9;
}

.gce-bookmark-note__btn--danger {
  color: rgb(var(--c-red-600, 220 38 38));
}
</style>
