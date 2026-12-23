<template>
  <div ref="rootRef" class="gce-toolbar" role="toolbar" :aria-label="t('ui.codeEditor.toolbar')">
    <template v-if="showUndoRedo">
      <button
        type="button"
        class="gce-toolbar__btn"
        :title="tip('undo')"
        :aria-label="t('ui.codeEditor.undo')"
        :disabled="disabled || readonly || !canUndo"
        @click="emit('undo')"
      >
        <DdUndo size="15" />
      </button>
      <button
        type="button"
        class="gce-toolbar__btn"
        :title="tip('redo')"
        :aria-label="t('ui.codeEditor.redo')"
        :disabled="disabled || readonly || !canRedo"
        @click="emit('redo')"
      >
        <DdRedo size="15" />
      </button>
      <span class="gce-toolbar__sep"></span>
    </template>

    <button type="button" class="gce-toolbar__btn" :title="t('ui.codeEditor.copyAll')" :aria-label="t('ui.codeEditor.copyAll')" @click="emit('copy-all')">
      <DdCopy size="15" />
    </button>
    <button
      type="button"
      class="gce-toolbar__btn"
      :title="t('ui.codeEditor.paste')"
      :aria-label="t('ui.codeEditor.paste')"
      :disabled="disabled || readonly"
      @click="emit('paste')"
    >
      <DdClipboard size="15" />
    </button>
    <span class="gce-toolbar__sep"></span>

    <button
      type="button"
      class="gce-toolbar__btn"
      :title="t('ui.codeEditor.import')"
      :aria-label="t('ui.codeEditor.import')"
      :disabled="disabled || readonly"
      @click="emit('import')"
    >
      <DdUpload size="15" />
    </button>
    <select
      class="gce-toolbar__select"
      :value="openEncoding"
      :title="t('ui.codeEditor.openEncoding')"
      :aria-label="t('ui.codeEditor.openEncoding')"
      data-testid="open-encoding-select"
      :disabled="disabled || readonly"
      @change="emit('update:openEncoding', ($event.target as HTMLSelectElement).value as CodeEditorOpenEncoding)"
    >
      <option v-for="opt in openEncodingOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </select>
    <button type="button" class="gce-toolbar__btn" :title="t('ui.codeEditor.export')" :aria-label="t('ui.codeEditor.export')" data-testid="save-as-btn" @click="emit('export')">
      <DdDownload size="15" />
    </button>
    <select
      class="gce-toolbar__select"
      :value="saveEncoding"
      :title="t('ui.codeEditor.saveEncoding')"
      :aria-label="t('ui.codeEditor.saveEncoding')"
      data-testid="save-encoding-select"
      @change="emit('update:saveEncoding', ($event.target as HTMLSelectElement).value as CodeEditorFileEncoding)"
    >
      <option v-for="opt in saveEncodingOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </select>
    <span class="gce-toolbar__sep"></span>

    <button
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': searchOpen }"
      :title="tip('search')"
      :aria-label="t('ui.codeEditor.search')"
      :aria-pressed="searchOpen"
      @click="emit('toggle-search')"
    >
      <DdSearch size="15" />
    </button>
    <button
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': softWrap }"
      :title="t('ui.codeEditor.toggleWrap')"
      :aria-label="t('ui.codeEditor.toggleWrap')"
      :aria-pressed="softWrap"
      @click="emit('toggle-wrap')"
    >
      <DdTextWrap size="15" />
    </button>
    <button
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': showInvisible }"
      :title="t('ui.codeEditor.toggleInvisible')"
      :aria-label="t('ui.codeEditor.toggleInvisible')"
      :aria-pressed="showInvisible"
      @click="emit('toggle-invisible')"
    >
      <DdParagraph size="15" />
    </button>

    <button
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': splitLayout === 'horizontal' }"
      :title="t('ui.codeEditor.splitHorizontal')"
      :aria-label="t('ui.codeEditor.splitHorizontal')"
      :aria-pressed="splitLayout === 'horizontal'"
      :disabled="disabled"
      data-testid="split-horizontal-btn"
      @click="emit('toggle-split', 'horizontal')"
    >
      <DdLayoutColumn size="15" />
    </button>
    <button
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': splitLayout === 'vertical' }"
      :title="t('ui.codeEditor.splitVertical')"
      :aria-label="t('ui.codeEditor.splitVertical')"
      :aria-pressed="splitLayout === 'vertical'"
      :disabled="disabled"
      data-testid="split-vertical-btn"
      @click="emit('toggle-split', 'vertical')"
    >
      <DdLayoutRow size="15" />
    </button>

    <span class="gce-toolbar__spacer"></span>

    <button
      ref="settingsButtonRef"
      type="button"
      class="gce-toolbar__btn"
      :class="{ 'gce-toolbar__btn--active': settingsOpen }"
      :title="t('ui.codeEditor.settings')"
      :aria-label="t('ui.codeEditor.settings')"
      :aria-expanded="settingsOpen"
      @click="toggleSettings"
    >
      <DdSettings size="15" />
    </button>

    <div v-if="settingsOpen" class="gce-toolbar__settings" :style="settingsStyle" role="dialog" :aria-label="t('ui.codeEditor.settings')">
      <label class="gce-toolbar__field">
        <span>{{ t('ui.codeEditor.fontFamily') }}</span>
        <select class="gce-toolbar__control" :value="fontFamily" @change="onSelectFont">
          <option v-for="option in fontOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
      <label class="gce-toolbar__field">
        <span>{{ t('ui.codeEditor.fontSize') }}</span>
        <input
          class="gce-toolbar__control"
          type="number"
          :min="minFontSize"
          :max="maxFontSize"
          :value="fontSize"
          @change="onNumberChange('fontSize', $event)"
        />
      </label>
      <label class="gce-toolbar__field">
        <span>{{ t('ui.codeEditor.lineHeight') }}</span>
        <input
          class="gce-toolbar__control"
          type="number"
          min="8"
          max="120"
          :value="lineHeight"
          @change="onNumberChange('lineHeight', $event)"
        />
      </label>
      <label class="gce-toolbar__field">
        <span>{{ t('ui.codeEditor.tabSize') }}</span>
        <input
          class="gce-toolbar__control"
          type="number"
          min="1"
          max="12"
          :value="tabSize"
          @change="onNumberChange('tabSize', $event)"
        />
      </label>
      <label class="gce-toolbar__field">
        <span>{{ t('ui.codeEditor.rulerColumn') }}</span>
        <input
          class="gce-toolbar__control"
          type="number"
          min="0"
          max="300"
          :value="rulerColumn"
          @change="onNumberChange('rulerColumn', $event)"
        />
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { CodeEditorFileEncoding, CodeEditorOpenEncoding, CodeEditorSplitLayout } from '../../types/form'
import { OPEN_ENCODING_OPTIONS, SAVE_ENCODING_OPTIONS } from './fileEncoding'
import {
  DdClipboard,
  DdCopy,
  DdDownload,
  DdLayoutColumn,
  DdLayoutRow,
  DdParagraph,
  DdRedo,
  DdSearch,
  DdSettings,
  DdTextWrap,
  DdUndo,
  DdUpload
} from '../../icon/ddCompatIcons'

interface ToolbarShortcutLabels {
  undo: string
  redo: string
  search: string
  replace: string
}

const props = withDefaults(defineProps<{
  canUndo: boolean
  canRedo: boolean
  showUndoRedo: boolean
  disabled: boolean
  readonly: boolean
  searchOpen: boolean
  softWrap: boolean
  showInvisible: boolean
  rulerColumn: number
  fontSize: number
  lineHeight: number
  fontFamily: string
  tabSize: number
  minFontSize: number
  maxFontSize: number
  shortcutLabels: ToolbarShortcutLabels
  openEncoding?: CodeEditorOpenEncoding
  saveEncoding?: CodeEditorFileEncoding
  splitLayout?: CodeEditorSplitLayout
}>(), { openEncoding: 'utf-8', saveEncoding: 'utf-8', splitLayout: 'off' })

const openEncodingOptions = OPEN_ENCODING_OPTIONS
const saveEncodingOptions = SAVE_ENCODING_OPTIONS

const emit = defineEmits<{
  undo: []
  redo: []
  'copy-all': []
  paste: []
  import: []
  export: []
  'toggle-split': [layout: CodeEditorSplitLayout]
  'update:openEncoding': [value: CodeEditorOpenEncoding]
  'update:saveEncoding': [value: CodeEditorFileEncoding]
  'toggle-search': []
  'toggle-wrap': []
  'toggle-invisible': []
  'update:fontSize': [value: number]
  'update:lineHeight': [value: number]
  'update:fontFamily': [value: string]
  'update:tabSize': [value: number]
  'update:rulerColumn': [value: number]
}>()

const { t } = useI18n()
const rootRef = ref<HTMLElement>()
const settingsButtonRef = ref<HTMLElement>()
const settingsOpen = ref(false)
const settingsPosition = ref({ left: 8, top: 40 })

const fontOptions = computed(() => {
  const base = [
    { label: 'JetBrains Mono', value: "'JetBrains Mono', Monaco, Consolas, monospace" },
    { label: 'Monaco', value: 'Monaco, Consolas, monospace' },
    { label: 'Consolas', value: 'Consolas, Monaco, monospace' },
    { label: 'Fira Code', value: "'Fira Code', Consolas, monospace" },
    { label: 'System Mono', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' }
  ]
  if (!base.some(option => option.value === props.fontFamily)) {
    return [{ label: props.fontFamily.split(',')[0].replace(/['"]/g, ''), value: props.fontFamily }, ...base]
  }
  return base
})

const settingsStyle = computed(() => ({
  left: `${settingsPosition.value.left}px`,
  top: `${settingsPosition.value.top}px`
}))

function tip(key: 'undo' | 'redo' | 'search' | 'replace'): string {
  const labels: Record<string, string> = {
    undo: t('ui.codeEditor.undo'),
    redo: t('ui.codeEditor.redo'),
    search: t('ui.codeEditor.search'),
    replace: t('ui.codeEditor.replace')
  }
  const shortcut = props.shortcutLabels[key]
  return shortcut ? `${labels[key]} (${shortcut})` : labels[key]
}

function toggleSettings(): void {
  if (settingsOpen.value) {
    settingsOpen.value = false
    return
  }
  const rect = settingsButtonRef.value?.getBoundingClientRect()
  const width = 240
  const height = 250
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800
  let left = rect ? rect.right - width : 8
  let top = rect ? rect.bottom + 4 : 40
  left = Math.max(4, Math.min(left, viewportWidth - width - 4))
  if (top + height > viewportHeight) top = Math.max(4, (rect ? rect.top : 40) - height - 4)
  settingsPosition.value = { left, top }
  settingsOpen.value = true
}

function onSelectFont(event: Event): void {
  emit('update:fontFamily', (event.target as HTMLSelectElement).value)
}

function onNumberChange(key: 'fontSize' | 'lineHeight' | 'tabSize' | 'rulerColumn', event: Event): void {
  const value = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(value)) return
  if (key === 'fontSize') emit('update:fontSize', value)
  else if (key === 'lineHeight') emit('update:lineHeight', value)
  else if (key === 'tabSize') emit('update:tabSize', value)
  else emit('update:rulerColumn', value)
}

function onPointerDown(event: PointerEvent): void {
  if (!settingsOpen.value) return
  const target = event.target as Node
  if (rootRef.value && rootRef.value.contains(target)) return
  settingsOpen.value = false
}

onMounted(() => window.addEventListener('pointerdown', onPointerDown, true))
onBeforeUnmount(() => window.removeEventListener('pointerdown', onPointerDown, true))
</script>

<style scoped>
.gce-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 3px 6px;
  border-bottom: 1px solid var(--gce-border);
  background: var(--gce-surface);
  flex: none;
}

.gce-toolbar__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--gce-muted);
  cursor: pointer;
}

.gce-toolbar__btn:hover:not(:disabled) {
  background: var(--gce-bg);
  color: var(--gce-text);
}

.gce-toolbar__btn--active {
  background: var(--gce-menu-active-bg);
  color: var(--gce-accent);
}

.gce-toolbar__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.gce-toolbar__sep {
  width: 1px;
  height: 16px;
  margin: 0 3px;
  background: var(--gce-border);
}

.gce-toolbar__spacer {
  flex: 1;
}

.gce-toolbar__settings {
  position: fixed;
  z-index: 55;
  width: 240px;
  padding: 10px;
  border: 1px solid var(--gce-border);
  border-radius: 10px;
  background: var(--gce-bg);
  color: var(--gce-text);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.16);
  font-size: 12px;
}

.gce-toolbar__field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.gce-toolbar__field:last-child {
  margin-bottom: 0;
}

.gce-toolbar__control {
  width: 120px;
  box-sizing: border-box;
  padding: 3px 6px;
  border: 1px solid var(--gce-border);
  border-radius: 6px;
  background: var(--gce-bg);
  color: var(--gce-text);
  font-size: 12px;
  outline: none;
}

.gce-toolbar__control:focus {
  border-color: var(--gce-accent);
}

.gce-toolbar__select {
  max-width: 86px;
  height: 24px;
  padding: 0 2px;
  border: 1px solid var(--gce-border);
  border-radius: 6px;
  background: var(--gce-bg);
  color: var(--gce-text);
  font-size: 11px;
  outline: none;
}
</style>
