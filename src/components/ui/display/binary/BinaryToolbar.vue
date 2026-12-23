<template>
  <div class="g-binary-editor__toolbar" data-testid="binary-toolbar">
    <div class="g-binary-editor__toolbar-left">
      <template v-if="!readonly">
        <button
          type="button"
          class="g-binary-editor__tool-btn"
          :disabled="!canUndo"
          :title="t('ui.binaryEditor.toolbar.undo')"
          data-testid="binary-btn-undo"
          @click="emit('undo')"
        >
          <DdUndo size="15" />
        </button>
        <button
          type="button"
          class="g-binary-editor__tool-btn"
          :disabled="!canRedo"
          :title="t('ui.binaryEditor.toolbar.redo')"
          data-testid="binary-btn-redo"
          @click="emit('redo')"
        >
          <DdRedo size="15" />
        </button>
        <span class="g-binary-editor__toolbar-sep" aria-hidden="true"></span>
      </template>

      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.copyHex')"
        data-testid="binary-btn-copy-hex"
        @click="emit('copyHex')"
      >
        <DdCheck v-if="copiedKind === 'hex'" size="15" />
        <DdCopy v-else size="15" />
      </button>
      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.copyBytes')"
        data-testid="binary-btn-copy-bytes"
        @click="emit('copyBytes')"
      >
        <DdCheck v-if="copiedKind === 'bytes'" size="15" />
        <DdClipboard v-else size="15" />
      </button>
      <button
        v-if="!readonly"
        type="button"
        class="g-binary-editor__tool-btn"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.paste')"
        data-testid="binary-btn-paste"
        @click="emit('paste')"
      >
        <DdEdit size="15" />
      </button>

      <div v-if="!readonly" class="g-binary-editor__popover-anchor">
        <button
          type="button"
          class="g-binary-editor__tool-btn"
          :class="{ 'g-binary-editor__tool-btn--active': fillOpen }"
          :disabled="totalSize === 0"
          :title="t('ui.binaryEditor.toolbar.fill')"
          data-testid="binary-btn-fill"
          @click="toggleFill"
        >
          <DdPalette size="15" />
        </button>
        <div v-if="fillOpen" class="g-binary-editor__popover" data-testid="binary-fill-popover">
          <div class="g-binary-editor__popover-title">{{ t('ui.binaryEditor.toolbar.fillTitle') }}</div>
          <div class="g-binary-editor__popover-row">
            <span class="g-binary-editor__popover-prefix">0x</span>
            <input
              v-model="fillInput"
              type="text"
              maxlength="2"
              class="g-binary-editor__popover-input g-binary-editor__popover-input--short"
              :placeholder="t('ui.binaryEditor.toolbar.fillPlaceholder')"
              data-testid="binary-fill-input"
              @keydown.enter.prevent="applyFill"
              @keydown.esc.prevent="fillOpen = false"
            />
            <button
              type="button"
              class="g-binary-editor__popover-confirm"
              data-testid="binary-fill-apply"
              @click="applyFill"
            >
              {{ t('ui.binaryEditor.toolbar.fillApply') }}
            </button>
          </div>
        </div>
      </div>

      <span class="g-binary-editor__toolbar-sep" aria-hidden="true"></span>

      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :class="{ 'g-binary-editor__tool-btn--active': searchOpen && !replaceOpen }"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.search')"
        data-testid="binary-btn-search"
        @click="emit('toggleSearch', false)"
      >
        <DdSearch size="15" />
      </button>
      <button
        v-if="!readonly"
        type="button"
        class="g-binary-editor__tool-btn"
        :class="{ 'g-binary-editor__tool-btn--active': searchOpen && replaceOpen }"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.replace')"
        data-testid="binary-btn-replace"
        @click="emit('toggleSearch', true)"
      >
        <DdSwap size="15" />
      </button>

      <div class="g-binary-editor__popover-anchor">
        <button
          type="button"
          class="g-binary-editor__tool-btn"
          :class="{ 'g-binary-editor__tool-btn--active': gotoOpen }"
          :disabled="totalSize === 0"
          :title="t('ui.binaryEditor.toolbar.goto')"
          data-testid="binary-btn-goto"
          @click="toggleGoto"
        >
          <DdArrowRight size="15" />
        </button>
        <div v-if="gotoOpen" class="g-binary-editor__popover" data-testid="binary-goto-popover">
          <div class="g-binary-editor__popover-title">{{ t('ui.binaryEditor.goto.title') }}</div>
          <div class="g-binary-editor__popover-row">
            <input
              ref="gotoInputRef"
              v-model="gotoInput"
              type="text"
              class="g-binary-editor__popover-input"
              :placeholder="t('ui.binaryEditor.goto.placeholder')"
              data-testid="binary-goto-input"
              @keydown.enter.prevent="submitGoto"
              @keydown.esc.prevent="gotoOpen = false"
            />
            <button
              type="button"
              class="g-binary-editor__popover-confirm"
              data-testid="binary-goto-submit"
              @click="submitGoto"
            >
              {{ t('ui.binaryEditor.goto.go') }}
            </button>
          </div>
          <div v-if="gotoError" class="g-binary-editor__popover-error" data-testid="binary-goto-error">
            {{ t('ui.binaryEditor.goto.invalid') }}
          </div>
          <div v-else class="g-binary-editor__popover-hint">
            {{ t('ui.binaryEditor.goto.rangeHint', { max: maxOffsetHex, maxDec: Math.max(0, totalSize - 1) }) }}
          </div>
        </div>
      </div>

      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.bookmark')"
        data-testid="binary-btn-bookmark"
        @click="emit('toggleBookmark')"
      >
        <DdPin size="15" />
      </button>

      <button
        v-if="hasHashProvider"
        type="button"
        class="g-binary-editor__tool-btn"
        :class="{ 'g-binary-editor__tool-btn--active': inspectorOpen && activeSideTab === 'checksum' }"
        :disabled="totalSize === 0"
        :title="t('ui.binaryEditor.toolbar.checksum')"
        data-testid="binary-btn-checksum"
        @click="emit('openSideTab', 'checksum')"
      >
        <DdShield size="15" />
      </button>
    </div>

    <div class="g-binary-editor__toolbar-right">
      <div class="g-binary-editor__seg" :title="t('ui.binaryEditor.toolbar.bytesPerLine')" role="group">
        <button
          type="button"
          class="g-binary-editor__seg-btn"
          :class="{ 'g-binary-editor__seg-btn--active': bytesPerLineMode === 'auto' }"
          data-testid="binary-cols-auto"
          @click="emit('update:bytesPerLineMode', 'auto')"
        >
          {{ t('ui.binaryEditor.toolbar.colsAuto') }}
        </button>
        <button
          type="button"
          class="g-binary-editor__seg-btn"
          :class="{ 'g-binary-editor__seg-btn--active': bytesPerLineMode === 8 }"
          data-testid="binary-cols-8"
          @click="emit('update:bytesPerLineMode', 8)"
        >
          {{ t('ui.binaryEditor.toolbar.cols8') }}
        </button>
        <button
          type="button"
          class="g-binary-editor__seg-btn"
          :class="{ 'g-binary-editor__seg-btn--active': bytesPerLineMode === 16 }"
          data-testid="binary-cols-16"
          @click="emit('update:bytesPerLineMode', 16)"
        >
          {{ t('ui.binaryEditor.toolbar.cols16') }}
        </button>
      </div>

      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :class="{ 'g-binary-editor__tool-btn--active': minimapOpen }"
        :title="t('ui.binaryEditor.toolbar.minimap')"
        data-testid="binary-btn-minimap"
        @click="emit('toggleMinimap')"
      >
        <DdMap size="15" />
      </button>

      <button
        type="button"
        class="g-binary-editor__tool-btn"
        :class="{ 'g-binary-editor__tool-btn--active': inspectorOpen }"
        :title="t('ui.binaryEditor.toolbar.inspector')"
        data-testid="binary-btn-inspector"
        @click="emit('toggleInspector')"
      >
        <DdLayoutColumn size="15" />
      </button>

      <div class="g-binary-editor__popover-anchor">
        <button
          type="button"
          class="g-binary-editor__tool-btn"
          :class="{ 'g-binary-editor__tool-btn--active': helpOpen }"
          :title="t('ui.binaryEditor.toolbar.help')"
          data-testid="binary-btn-help"
          @click="toggleHelp"
        >
          <DdInfo size="15" />
        </button>
        <div
          v-if="helpOpen"
          class="g-binary-editor__popover g-binary-editor__popover--right g-binary-editor__popover--help"
          data-testid="binary-help-popover"
        >
          <div class="g-binary-editor__popover-title">{{ t('ui.binaryEditor.help.title') }}</div>
          <ul class="g-binary-editor__help-list">
            <li>{{ t('ui.binaryEditor.help.nav') }}</li>
            <li>{{ t('ui.binaryEditor.help.edit') }}</li>
            <li>{{ t('ui.binaryEditor.help.search') }}</li>
            <li>{{ t('ui.binaryEditor.help.bookmark') }}</li>
            <li>{{ t('ui.binaryEditor.help.clipboard') }}</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  DdArrowRight,
  DdCheck,
  DdClipboard,
  DdCopy,
  DdEdit,
  DdInfo,
  DdLayoutColumn,
  DdMap,
  DdPalette,
  DdPin,
  DdRedo,
  DdSearch,
  DdShield,
  DdSwap,
  DdUndo
} from '../../icon/ddCompatIcons'
import { parseOffsetInput } from './binarySearch'
import type { BinaryBytesPerLineMode, BinarySideTab } from './binaryTypes'

interface Props {
  totalSize: number
  readonly: boolean
  canUndo: boolean
  canRedo: boolean
  copiedKind: 'hex' | 'bytes' | null
  searchOpen: boolean
  replaceOpen: boolean
  hasHashProvider: boolean
  bytesPerLineMode: BinaryBytesPerLineMode
  minimapOpen: boolean
  inspectorOpen: boolean
  activeSideTab: BinarySideTab
}

const props = defineProps<Props>()

const emit = defineEmits<{
  undo: []
  redo: []
  copyHex: []
  copyBytes: []
  paste: []
  fill: [byteValue: number]
  toggleSearch: [withReplace: boolean]
  gotoOffset: [offset: number]
  toggleBookmark: []
  openSideTab: [tab: BinarySideTab]
  'update:bytesPerLineMode': [mode: BinaryBytesPerLineMode]
  toggleMinimap: []
  toggleInspector: []
}>()

const { t } = useI18n()
const fillOpen = ref(false)
const fillInput = ref('00')
const gotoOpen = ref(false)
const gotoInput = ref('')
const gotoError = ref(false)
const gotoInputRef = ref<HTMLInputElement | null>(null)
const helpOpen = ref(false)

const maxOffsetHex = computed(() => Math.max(0, props.totalSize - 1).toString(16).toUpperCase())

function closePopovers() {
  fillOpen.value = false
  gotoOpen.value = false
  helpOpen.value = false
}

function toggleFill() {
  const next = !fillOpen.value
  closePopovers()
  fillOpen.value = next
}

function applyFill() {
  const clean = fillInput.value.trim().replace(/^0x/i, '')
  if (!/^[0-9a-f]{1,2}$/i.test(clean)) return
  emit('fill', Number.parseInt(clean, 16))
  fillOpen.value = false
}

function toggleGoto() {
  const next = !gotoOpen.value
  closePopovers()
  gotoOpen.value = next
  gotoError.value = false
  if (next) {
    nextTick(() => {
      gotoInputRef.value?.focus()
      gotoInputRef.value?.select()
    })
  }
}

function openGoto() {
  closePopovers()
  gotoOpen.value = true
  gotoError.value = false
  nextTick(() => {
    gotoInputRef.value?.focus()
    gotoInputRef.value?.select()
  })
}

function submitGoto() {
  const resolved = parseOffsetInput(gotoInput.value, props.totalSize)
  if (resolved === null) {
    gotoError.value = true
    return
  }
  gotoError.value = false
  gotoOpen.value = false
  emit('gotoOffset', resolved)
}

function toggleHelp() {
  const next = !helpOpen.value
  closePopovers()
  helpOpen.value = next
}

function handleOutsideClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  if (!target?.closest('.g-binary-editor__popover-anchor')) {
    closePopovers()
  }
}

onMounted(() => document.addEventListener('pointerdown', handleOutsideClick))
onBeforeUnmount(() => document.removeEventListener('pointerdown', handleOutsideClick))

defineExpose({ openGoto, closePopovers })
</script>

<style scoped src="./BinaryToolbar.styles.css"></style>
