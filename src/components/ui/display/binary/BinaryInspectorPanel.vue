<template>
  <aside class="g-binary-editor__side" data-testid="binary-side-panel">
    <div class="g-binary-editor__side-header">
      <div class="g-binary-editor__side-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          class="g-binary-editor__side-tab"
          :class="{ 'g-binary-editor__side-tab--active': activeTab === 'inspector' }"
          :aria-selected="activeTab === 'inspector'"
          data-testid="side-tab-inspector"
          @click="emit('update:activeTab', 'inspector')"
        >
          {{ t('ui.binaryEditor.side.inspector') }}
        </button>
        <button
          type="button"
          role="tab"
          class="g-binary-editor__side-tab"
          :class="{ 'g-binary-editor__side-tab--active': activeTab === 'bookmarks' }"
          :aria-selected="activeTab === 'bookmarks'"
          data-testid="side-tab-bookmarks"
          @click="emit('update:activeTab', 'bookmarks')"
        >
          {{ t('ui.binaryEditor.side.bookmarks') }}
          <span v-if="bookmarks.length > 0" class="g-binary-editor__side-count">{{ bookmarks.length }}</span>
        </button>
        <button
          v-if="hasHashProvider"
          type="button"
          role="tab"
          class="g-binary-editor__side-tab"
          :class="{ 'g-binary-editor__side-tab--active': activeTab === 'checksum' }"
          :aria-selected="activeTab === 'checksum'"
          data-testid="side-tab-checksum"
          @click="emit('update:activeTab', 'checksum')"
        >
          {{ t('ui.binaryEditor.side.checksum') }}
        </button>
      </div>
      <button
        type="button"
        class="g-binary-editor__side-close"
        :title="t('ui.binaryEditor.side.collapse')"
        data-testid="side-close-btn"
        @click="emit('close')"
      >
        <DdClose size="14" />
      </button>
    </div>

    <!-- Data Inspector -->
    <div v-if="activeTab === 'inspector'" class="g-binary-editor__side-body" data-testid="binary-inspector-pane">
      <div class="g-binary-editor__inspector-bar">
        <span class="g-binary-editor__inspector-offset">
          {{ t('ui.binaryEditor.inspector.offset') }}: <strong>0x{{ formattedCursor }}</strong>
        </span>
        <div class="g-binary-editor__seg" role="group" :title="t('ui.binaryEditor.inspector.endianness')">
          <button
            type="button"
            class="g-binary-editor__seg-btn"
            :class="{ 'g-binary-editor__seg-btn--active': endianness === 'le' }"
            data-testid="inspector-endian-le"
            @click="emit('update:endianness', 'le')"
          >
            {{ t('ui.binaryEditor.inspector.le') }}
          </button>
          <button
            type="button"
            class="g-binary-editor__seg-btn"
            :class="{ 'g-binary-editor__seg-btn--active': endianness === 'be' }"
            data-testid="inspector-endian-be"
            @click="emit('update:endianness', 'be')"
          >
            {{ t('ui.binaryEditor.inspector.be') }}
          </button>
        </div>
      </div>

      <table class="g-binary-editor__inspector-table">
        <thead>
          <tr>
            <th>{{ t('ui.binaryEditor.inspector.type') }}</th>
            <th>{{ t('ui.binaryEditor.inspector.value') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in inspectorEntries"
            :key="item.key"
            class="g-binary-editor__inspector-row"
            :class="{ 'g-binary-editor__inspector-row--disabled': !item.available }"
            :data-testid="`inspector-row-${item.key}`"
            :title="item.available ? t('ui.binaryEditor.inspector.copyValue') : undefined"
            @click="item.available && copyInspectorValue(item.key, item.value)"
          >
            <td class="g-binary-editor__inspector-type">{{ t(item.labelKey) }}</td>
            <td class="g-binary-editor__inspector-val">
              <span v-if="copiedKey === item.key" class="g-binary-editor__copied-tag">
                {{ t('ui.binaryEditor.inspector.copied') }}
              </span>
              <template v-else>{{ item.value }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Bookmarks -->
    <div v-else-if="activeTab === 'bookmarks'" class="g-binary-editor__side-body" data-testid="binary-bookmarks-pane">
      <div class="g-binary-editor__bookmark-add">
        <input
          v-model="bookmarkLabel"
          type="text"
          class="g-binary-editor__side-input"
          :placeholder="t('ui.binaryEditor.bookmarks.labelPlaceholder')"
          data-testid="bookmark-label-input"
          @keydown.enter.prevent="submitBookmark"
        />
        <button
          type="button"
          class="g-binary-editor__side-primary"
          :disabled="totalSize === 0"
          data-testid="bookmark-add-btn"
          @click="submitBookmark"
        >
          {{ t('ui.binaryEditor.bookmarks.add') }}
        </button>
      </div>

      <div v-if="bookmarks.length === 0" class="g-binary-editor__side-empty" data-testid="bookmarks-empty">
        {{ t('ui.binaryEditor.bookmarks.empty') }}
      </div>
      <ul v-else class="g-binary-editor__bookmark-list">
        <li
          v-for="bm in bookmarks"
          :key="bm.id"
          class="g-binary-editor__bookmark-item"
          :data-testid="`bookmark-item-${bm.id}`"
        >
          <button
            type="button"
            class="g-binary-editor__bookmark-jump"
            :title="t('ui.binaryEditor.bookmarks.jump', { offset: bm.offset.toString(16).toUpperCase() })"
            @click="emit('jumpBookmark', bm)"
          >
            <span class="g-binary-editor__bookmark-addr">
              0x{{ formatAddr(bm.offset) }}
            </span>
            <span class="g-binary-editor__bookmark-label">{{ bm.label }}</span>
          </button>
          <button
            type="button"
            class="g-binary-editor__bookmark-del"
            :title="t('ui.binaryEditor.bookmarks.remove')"
            :data-testid="`bookmark-del-${bm.id}`"
            @click="emit('removeBookmark', bm.id)"
          >
            <DdDelete size="13" />
          </button>
        </li>
      </ul>
    </div>

    <!-- Checksum (Host Provider) -->
    <div v-else-if="activeTab === 'checksum' && hasHashProvider" class="g-binary-editor__side-body" data-testid="binary-checksum-pane">
      <div class="g-binary-editor__checksum-field">
        <span class="g-binary-editor__checksum-label">{{ t('ui.binaryEditor.checksum.algorithm') }}</span>
        <div class="g-binary-editor__seg" role="group">
          <button
            v-for="algo in ALGORITHMS"
            :key="algo"
            type="button"
            class="g-binary-editor__seg-btn"
            :class="{ 'g-binary-editor__seg-btn--active': hashAlgorithm === algo }"
            :data-testid="`checksum-algo-${algo}`"
            @click="emit('update:hashAlgorithm', algo)"
          >
            {{ algo }}
          </button>
        </div>
      </div>

      <div class="g-binary-editor__checksum-field">
        <span class="g-binary-editor__checksum-label">{{ t('ui.binaryEditor.checksum.scope') }}</span>
        <div class="g-binary-editor__seg" role="group">
          <button
            type="button"
            class="g-binary-editor__seg-btn"
            :class="{ 'g-binary-editor__seg-btn--active': hashScope === 'all' }"
            data-testid="checksum-scope-all"
            @click="emit('update:hashScope', 'all')"
          >
            {{ t('ui.binaryEditor.checksum.scopeAll') }}
          </button>
          <button
            type="button"
            class="g-binary-editor__seg-btn"
            :class="{ 'g-binary-editor__seg-btn--active': hashScope === 'selection' }"
            :disabled="!hasSelection"
            data-testid="checksum-scope-selection"
            @click="emit('update:hashScope', 'selection')"
          >
            {{ t('ui.binaryEditor.checksum.scopeSelection') }}
          </button>
        </div>
      </div>

      <button
        type="button"
        class="g-binary-editor__side-primary g-binary-editor__side-primary--full"
        :disabled="totalSize === 0 || hashLoading"
        data-testid="checksum-calc-btn"
        @click="emit('calculateHash')"
      >
        {{ hashLoading ? t('ui.binaryEditor.checksum.calculating') : t('ui.binaryEditor.checksum.calculate') }}
      </button>

      <div v-if="hashError" class="g-binary-editor__checksum-error" data-testid="checksum-error">
        {{ t('ui.binaryEditor.checksum.error', { message: hashError }) }}
      </div>
      <div v-else-if="hashResult" class="g-binary-editor__checksum-result" data-testid="checksum-result">
        <code class="g-binary-editor__checksum-value">{{ hashResult }}</code>
        <button
          type="button"
          class="g-binary-editor__checksum-copy"
          data-testid="checksum-copy-btn"
          @click="copyHashValue"
        >
          <DdCheck v-if="copiedHash" size="13" />
          <DdCopy v-else size="13" />
          <span>{{ copiedHash ? t('ui.binaryEditor.checksum.copied') : t('ui.binaryEditor.checksum.copy') }}</span>
        </button>
      </div>
      <div v-else class="g-binary-editor__side-empty">
        {{ t('ui.binaryEditor.checksum.empty') }}
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdClose, DdCopy, DdDelete } from '../../icon/ddCompatIcons'
import { formatBinaryAddress } from './binaryGridLayout'
import type {
  BinaryBookmark,
  BinaryEndianness,
  BinaryHashAlgorithm,
  BinaryHashScope,
  BinarySideTab,
  InspectorEntry
} from './binaryTypes'

interface Props {
  activeTab: BinarySideTab
  endianness: BinaryEndianness
  cursor: number
  totalSize: number
  inspectorEntries: InspectorEntry[]
  bookmarks: BinaryBookmark[]
  hasHashProvider: boolean
  hasSelection: boolean
  hashAlgorithm: BinaryHashAlgorithm
  hashScope: BinaryHashScope
  hashLoading: boolean
  hashResult: string
  hashError: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:activeTab': [tab: BinarySideTab]
  'update:endianness': [endian: BinaryEndianness]
  'update:hashAlgorithm': [algo: BinaryHashAlgorithm]
  'update:hashScope': [scope: BinaryHashScope]
  addBookmark: [label: string]
  jumpBookmark: [bookmark: BinaryBookmark]
  removeBookmark: [id: string]
  calculateHash: []
  close: []
}>()

const ALGORITHMS: BinaryHashAlgorithm[] = ['MD5', 'SHA-1', 'SHA-256']

const { t } = useI18n()
const bookmarkLabel = ref('')
const copiedKey = ref<string | null>(null)
const copiedHash = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const formattedCursor = computed(() => (
  props.totalSize > 0 ? formatBinaryAddress(props.cursor, props.totalSize) : '00000000'
))

function formatAddr(offset: number): string {
  return formatBinaryAddress(offset, Math.max(props.totalSize, offset + 1))
}

function submitBookmark() {
  emit('addBookmark', bookmarkLabel.value.trim())
  bookmarkLabel.value = ''
}

async function copyInspectorValue(key: string, value: string) {
  try {
    await navigator.clipboard?.writeText(value)
  } catch {
    // 忽略无剪贴板权限环境
  }
  copiedKey.value = key
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedKey.value = null
  }, 1200)
}

async function copyHashValue() {
  if (!props.hashResult) return
  try {
    await navigator.clipboard?.writeText(props.hashResult)
  } catch {
    // 忽略无剪贴板权限环境
  }
  copiedHash.value = true
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedHash.value = false
  }, 1200)
}
</script>

<style scoped src="./BinaryInspectorPanel.styles.css"></style>
