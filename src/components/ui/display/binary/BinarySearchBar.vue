<template>
  <div class="g-binary-editor__searchbar" data-testid="binary-searchbar">
    <div class="g-binary-editor__search-row">
      <div class="g-binary-editor__seg" role="group">
        <button
          type="button"
          class="g-binary-editor__seg-btn"
          :class="{ 'g-binary-editor__seg-btn--active': mode === 'hex' }"
          data-testid="search-mode-hex"
          @click="emit('update:mode', 'hex')"
        >
          {{ t('ui.binaryEditor.search.modeHex') }}
        </button>
        <button
          type="button"
          class="g-binary-editor__seg-btn"
          :class="{ 'g-binary-editor__seg-btn--active': mode === 'text' }"
          data-testid="search-mode-text"
          @click="emit('update:mode', 'text')"
        >
          {{ t('ui.binaryEditor.search.modeText') }}
        </button>
      </div>

      <div class="g-binary-editor__search-input-wrap">
        <input
          ref="patternInput"
          :value="pattern"
          type="text"
          class="g-binary-editor__search-input"
          :placeholder="mode === 'hex' ? t('ui.binaryEditor.search.hexPlaceholder') : t('ui.binaryEditor.search.textPlaceholder')"
          data-testid="binary-search-input"
          @input="emit('update:pattern', ($event.target as HTMLInputElement).value)"
          @keydown.enter.prevent="($event.shiftKey ? emit('prev') : emit('next'))"
          @keydown.esc.prevent="emit('close')"
        />
        <button
          v-if="pattern"
          type="button"
          class="g-binary-editor__search-clear"
          :title="t('ui.clear')"
          :aria-label="t('ui.clear')"
          data-testid="binary-search-clear"
          @click="emit('update:pattern', '')"
        >
          <DdClose size="12" />
        </button>
      </div>

      <button
        v-if="mode === 'text'"
        type="button"
        class="g-binary-editor__search-opt"
        :class="{ 'g-binary-editor__search-opt--active': caseSensitive }"
        :title="t('ui.binaryEditor.search.caseSensitive')"
        data-testid="search-case-toggle"
        @click="emit('update:caseSensitive', !caseSensitive)"
      >
        Aa
      </button>

      <span class="g-binary-editor__search-count" data-testid="binary-search-count">
        <template v-if="searching">{{ t('ui.binaryEditor.search.searching') }}</template>
        <template v-else-if="invalidHex">{{ t('ui.binaryEditor.search.invalidHex') }}</template>
        <template v-else-if="totalMatches > 0">
          {{ t('ui.binaryEditor.search.matchCount', { current: currentIndex + 1, total: totalMatches }) }}
        </template>
        <template v-else-if="pattern">{{ t('ui.binaryEditor.search.noMatch') }}</template>
      </span>

      <button
        type="button"
        class="g-binary-editor__icon-btn"
        :disabled="totalMatches === 0"
        :title="t('ui.binaryEditor.search.prev')"
        data-testid="binary-search-prev"
        @click="emit('prev')"
      >
        <DdChevronUp size="14" />
      </button>
      <button
        type="button"
        class="g-binary-editor__icon-btn"
        :disabled="totalMatches === 0"
        :title="t('ui.binaryEditor.search.next')"
        data-testid="binary-search-next"
        @click="emit('next')"
      >
        <DdChevronDown size="14" />
      </button>

      <button
        v-if="!readonly"
        type="button"
        class="g-binary-editor__icon-btn"
        :class="{ 'g-binary-editor__icon-btn--active': showReplace }"
        :title="t('ui.binaryEditor.toolbar.replace')"
        data-testid="binary-toggle-replace"
        @click="emit('update:showReplace', !showReplace)"
      >
        <DdSwap size="14" />
      </button>

      <button
        type="button"
        class="g-binary-editor__icon-btn"
        :title="t('ui.binaryEditor.search.close')"
        data-testid="binary-search-close"
        @click="emit('close')"
      >
        <DdClose size="14" />
      </button>
    </div>

    <div v-if="showReplace && !readonly" class="g-binary-editor__search-row g-binary-editor__search-row--replace">
      <div class="g-binary-editor__search-input-wrap g-binary-editor__search-input-wrap--replace">
        <input
          :value="replaceText"
          type="text"
          class="g-binary-editor__search-input"
          :placeholder="t('ui.binaryEditor.search.replacePlaceholder')"
          data-testid="binary-replace-input"
          @input="emit('update:replaceText', ($event.target as HTMLInputElement).value)"
          @keydown.enter.prevent="emit('replaceCurrent')"
          @keydown.esc.prevent="emit('close')"
        />
        <button
          v-if="replaceText"
          type="button"
          class="g-binary-editor__search-clear"
          :title="t('ui.clear')"
          @click="emit('update:replaceText', '')"
        >
          <DdClose size="12" />
        </button>
      </div>

      <button
        type="button"
        class="g-binary-editor__text-btn"
        :disabled="totalMatches === 0 || !canReplace"
        data-testid="binary-replace-current"
        @click="emit('replaceCurrent')"
      >
        {{ t('ui.binaryEditor.search.replaceCurrent') }}
      </button>
      <button
        type="button"
        class="g-binary-editor__text-btn"
        :disabled="totalMatches === 0 || !canReplace"
        data-testid="binary-replace-all"
        @click="emit('replaceAll')"
      >
        {{ t('ui.binaryEditor.search.replaceAll') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdChevronDown, DdChevronUp, DdClose, DdSwap } from '../../icon/ddCompatIcons'
import type { BinarySearchMode } from './binaryTypes'

interface Props {
  mode: BinarySearchMode
  pattern: string
  caseSensitive: boolean
  replaceText: string
  showReplace: boolean
  readonly: boolean
  totalMatches: number
  currentIndex: number
  searching: boolean
  invalidHex: boolean
  canReplace: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  'update:mode': [value: BinarySearchMode]
  'update:pattern': [value: string]
  'update:caseSensitive': [value: boolean]
  'update:replaceText': [value: string]
  'update:showReplace': [value: boolean]
  prev: []
  next: []
  replaceCurrent: []
  replaceAll: []
  close: []
}>()

const { t } = useI18n()
const patternInput = ref<HTMLInputElement | null>(null)

function focusInput() {
  nextTick(() => {
    patternInput.value?.focus()
    patternInput.value?.select()
  })
}

defineExpose({ focusInput })
</script>

<style scoped>
.g-binary-editor__searchbar {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 5px 8px;
  background: rgb(var(--c-slate-50, 248 250 252));
  border-bottom: 1px solid rgb(var(--c-slate-200, 226 232 240));
}

.g-binary-editor__search-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.g-binary-editor__seg {
  display: inline-flex;
  border: 1px solid rgb(var(--c-slate-300, 203 213 225));
  border-radius: 4px;
  overflow: hidden;
  background: rgb(var(--c-white, 255 255 255));
}

.g-binary-editor__seg-btn {
  height: 22px;
  padding: 0 7px;
  font-size: 11px;
  font-weight: 500;
  color: rgb(var(--c-slate-600, 71 85 105));
  background: transparent;
  border: 0;
  cursor: pointer;
}

.g-binary-editor__seg-btn:hover {
  background: rgb(var(--c-slate-100, 241 245 249));
}

.g-binary-editor__seg-btn--active,
.g-binary-editor__seg-btn--active:hover {
  background: rgb(var(--c-emerald-600, 5 150 105));
  color: rgb(var(--c-white, 255 255 255));
}

.g-binary-editor__search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 220px;
  min-width: 140px;
  max-width: 360px;
}

.g-binary-editor__search-input-wrap--replace {
  max-width: 420px;
}

.g-binary-editor__search-input {
  width: 100%;
  height: 24px;
  padding: 0 22px 0 8px;
  border: 1px solid rgb(var(--c-slate-300, 203 213 225));
  border-radius: 4px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-slate-800, 30 41 59));
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  outline: none;
}

.g-binary-editor__search-input:focus {
  border-color: rgb(var(--c-blue-500, 59 130 246));
}

.g-binary-editor__search-clear {
  position: absolute;
  right: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: rgb(var(--c-slate-400, 148 163 184));
  cursor: pointer;
}

.g-binary-editor__search-clear:hover {
  color: rgb(var(--c-slate-700, 51 65 85));
  background: rgb(var(--c-slate-100, 241 245 249));
}

.g-binary-editor__search-opt {
  height: 24px;
  padding: 0 6px;
  border: 1px solid rgb(var(--c-slate-300, 203 213 225));
  border-radius: 4px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-slate-600, 71 85 105));
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.g-binary-editor__search-opt--active,
.g-binary-editor__search-opt--active:hover {
  background: rgb(var(--c-emerald-600, 5 150 105));
  border-color: rgb(var(--c-emerald-600, 5 150 105));
  color: rgb(var(--c-white, 255 255 255));
}

.g-binary-editor__search-count {
  font-size: 11.5px;
  color: rgb(var(--c-slate-500, 100 116 139));
  white-space: nowrap;
  min-width: 54px;
}

.g-binary-editor__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: rgb(var(--c-slate-600, 71 85 105));
  cursor: pointer;
}

.g-binary-editor__icon-btn:hover:not(:disabled) {
  background: rgb(var(--c-slate-200, 226 232 240) / 70%);
  color: rgb(var(--c-slate-900, 15 23 42));
}

.g-binary-editor__icon-btn:disabled {
  color: rgb(var(--c-slate-300, 203 213 225));
  cursor: not-allowed;
}

.g-binary-editor__icon-btn--active {
  background: rgb(var(--c-blue-100, 219 234 254));
  color: rgb(var(--c-blue-700, 29 78 216));
}

.g-binary-editor__text-btn {
  height: 24px;
  padding: 0 8px;
  border: 1px solid rgb(var(--c-slate-300, 203 213 225));
  border-radius: 4px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-slate-700, 51 65 85));
  font-size: 11.5px;
  cursor: pointer;
}

.g-binary-editor__text-btn:hover:not(:disabled) {
  background: rgb(var(--c-slate-100, 241 245 249));
}

.g-binary-editor__text-btn:disabled {
  color: rgb(var(--c-slate-400, 148 163 184));
  cursor: not-allowed;
}
</style>
