<template>
  <div class="gce-qr" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="gce-qr__card">
      <div class="gce-qr__header">
        <span class="gce-qr__title">{{ t('ui.codeEditor.qrTitle') }}</span>
        <button type="button" class="gce-qr__close" :aria-label="t('ui.codeEditor.close')" @click="emit('close')">
          <DdClose size="16" />
        </button>
      </div>
      <div class="gce-qr__body">
        <template v-if="message">
          <p class="gce-qr__message">{{ message }}</p>
        </template>
        <template v-else-if="matrix">
          <svg class="gce-qr__svg" :viewBox="`0 0 ${matrix.size + 8} ${matrix.size + 8}`" shape-rendering="crispEdges" role="img">
            <rect class="gce-qr__bg" x="0" y="0" :width="matrix.size + 8" :height="matrix.size + 8" />
            <path class="gce-qr__fg" :d="path" />
          </svg>
        </template>
        <div v-if="charCount > 0" class="gce-qr__count">{{ t('ui.codeEditor.qrChars', { count: charCount }) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdClose } from '../../icon/ddCompatIcons'
import { encodeQr, type QrMatrix } from './qr'

const MAX_QR_CHARS = 256

const props = defineProps<{ text: string }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()

const charCount = computed(() => Array.from(props.text).length)

const encoded = computed<{ matrix: QrMatrix | null; error: '' | 'empty' | 'too-long' | 'encode' }>(() => {
  if (!props.text) return { matrix: null, error: 'empty' }
  if (charCount.value > MAX_QR_CHARS) return { matrix: null, error: 'too-long' }
  try {
    return { matrix: encodeQr(props.text), error: '' }
  } catch {
    return { matrix: null, error: 'encode' }
  }
})

const matrix = computed(() => encoded.value.matrix)
const message = computed(() => {
  switch (encoded.value.error) {
    case 'empty':
      return t('ui.codeEditor.qrEmpty')
    case 'too-long':
      return t('ui.codeEditor.qrTooLong', { count: charCount.value })
    case 'encode':
      return t('ui.codeEditor.qrError')
    default:
      return ''
  }
})

const path = computed(() => {
  const current = matrix.value
  if (!current) return ''
  let d = ''
  for (let y = 0; y < current.size; y++) {
    for (let x = 0; x < current.size; x++) {
      if (current.modules[y][x]) d += `M${x + 4} ${y + 4}h1v1h-1z`
    }
  }
  return d
})

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.gce-qr {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgb(0 0 0 / 0.35);
}

.gce-qr__card {
  width: 280px;
  max-width: 100%;
  border: 1px solid var(--gce-border);
  border-radius: 12px;
  background: var(--gce-bg);
  color: var(--gce-text);
  box-shadow: 0 16px 40px rgb(0 0 0 / 0.2);
  overflow: hidden;
}

.gce-qr__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--gce-border);
}

.gce-qr__title {
  font-size: 13px;
  font-weight: 600;
}

.gce-qr__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--gce-muted);
  cursor: pointer;
}

.gce-qr__close:hover {
  color: var(--gce-text);
  background: var(--gce-surface);
}

.gce-qr__body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
}

.gce-qr__svg {
  width: 220px;
  height: 220px;
  border-radius: 6px;
  border: 1px solid var(--gce-border);
}

.gce-qr__bg {
  fill: rgb(var(--c-white, 255 255 255));
}

.gce-qr__fg {
  fill: rgb(var(--c-gray-900, 17 24 39));
}

.gce-qr__message {
  margin: 0;
  padding: 24px 8px;
  font-size: 13px;
  line-height: 1.6;
  text-align: center;
  color: var(--gce-text);
}

.gce-qr__count {
  font-size: 12px;
  color: var(--gce-muted);
}
</style>
