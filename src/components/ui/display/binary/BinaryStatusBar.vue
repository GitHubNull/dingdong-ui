<template>
  <div class="g-binary-editor__statusbar" data-testid="binary-statusbar">
    <div class="g-binary-editor__status-group">
      <span class="g-binary-editor__status-item" data-testid="status-offset">
        <span class="g-binary-editor__status-label">{{ t('ui.binaryEditor.status.offset') }}</span>
        <span class="g-binary-editor__status-value">
          0x{{ formattedOffset }} ({{ cursor }})
        </span>
      </span>

      <span v-if="selectionLength > 0" class="g-binary-editor__status-item" data-testid="status-selection">
        <span class="g-binary-editor__status-label">{{ t('ui.binaryEditor.status.selection') }}</span>
        <span class="g-binary-editor__status-value">
          0x{{ formattedSelStart }}..0x{{ formattedSelEnd }} ({{ selectionLength }} B)
        </span>
      </span>

      <span v-if="currentByte !== null" class="g-binary-editor__status-item" data-testid="status-byte">
        <span class="g-binary-editor__status-label">{{ t('ui.binaryEditor.status.byte') }}</span>
        <span class="g-binary-editor__status-value">
          0x{{ currentByteHex }} · {{ currentByte }} · {{ currentByteBin }}
        </span>
      </span>

      <span class="g-binary-editor__status-item" data-testid="status-size">
        <span class="g-binary-editor__status-label">{{ t('ui.binaryEditor.status.size') }}</span>
        <span class="g-binary-editor__status-value">{{ formattedSize }}</span>
      </span>
    </div>

    <div class="g-binary-editor__status-group g-binary-editor__status-group--right">
      <span
        v-if="dirtyCount > 0"
        class="g-binary-editor__status-badge g-binary-editor__status-badge--dirty"
        data-testid="status-dirty"
      >
        {{ t('ui.binaryEditor.status.modified', { count: dirtyCount }) }}
      </span>
      <span
        class="g-binary-editor__status-badge"
        :class="readonly ? 'g-binary-editor__status-badge--ro' : 'g-binary-editor__status-badge--ovr'"
        data-testid="status-mode"
      >
        {{ readonly ? t('ui.binaryEditor.status.modeReadonly') : t('ui.binaryEditor.status.modeOverwrite') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatBinaryAddress, formatByteSize } from './binaryGridLayout'
import type { BinaryByteRange } from './binaryTypes'

interface Props {
  totalSize: number
  cursor: number
  selection: BinaryByteRange | null
  currentByte: number | null
  readonly: boolean
  dirtyCount: number
}

const props = defineProps<Props>()
const { t } = useI18n()

const formattedOffset = computed(() => (
  props.totalSize > 0 ? formatBinaryAddress(props.cursor, props.totalSize) : '00000000'
))
const selectionLength = computed(() => (
  props.selection ? props.selection.end - props.selection.start + 1 : 0
))
const formattedSelStart = computed(() => (
  props.selection ? props.selection.start.toString(16).toUpperCase() : '0'
))
const formattedSelEnd = computed(() => (
  props.selection ? props.selection.end.toString(16).toUpperCase() : '0'
))
const currentByteHex = computed(() => (
  props.currentByte === null ? '--' : props.currentByte.toString(16).padStart(2, '0').toUpperCase()
))
const currentByteBin = computed(() => (
  props.currentByte === null ? '--------' : props.currentByte.toString(2).padStart(8, '0')
))
const formattedSize = computed(() => formatByteSize(props.totalSize))
</script>

<style scoped>
.g-binary-editor__statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 26px;
  padding: 2px 10px;
  background: rgb(var(--c-slate-50, 248 250 252));
  border-top: 1px solid rgb(var(--c-slate-200, 226 232 240));
  color: rgb(var(--c-slate-600, 71 85 105));
  font-size: 11.5px;
  line-height: 1.4;
  user-select: none;
  flex-wrap: wrap;
}

.g-binary-editor__status-group {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  min-width: 0;
}

.g-binary-editor__status-group--right {
  gap: 6px;
  margin-left: auto;
}

.g-binary-editor__status-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.g-binary-editor__status-label {
  color: rgb(var(--c-slate-400, 148 163 184));
}

.g-binary-editor__status-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: rgb(var(--c-slate-700, 51 65 85));
}

.g-binary-editor__status-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 3px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
}

.g-binary-editor__status-badge--ovr {
  background: rgb(var(--c-emerald-100, 209 250 229));
  color: rgb(var(--c-emerald-700, 4 120 87));
}

.g-binary-editor__status-badge--ro {
  background: rgb(var(--c-slate-200, 226 232 240));
  color: rgb(var(--c-slate-600, 71 85 105));
}

.g-binary-editor__status-badge--dirty {
  background: rgb(var(--c-rose-100, 255 228 230));
  color: rgb(var(--c-rose-700, 190 18 60));
}
</style>
