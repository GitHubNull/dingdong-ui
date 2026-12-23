<template>
  <div class="gce-bookmark-tip" role="tooltip" :style="{ left: `${position.left}px`, top: `${position.top}px` }">
    <div class="gce-bookmark-tip__header">
      <span class="gce-bookmark-tip__icon" :style="{ color }">
        <component :is="iconComponent" size="12" />
      </span>
      <span class="gce-bookmark-tip__title">{{ t('ui.codeEditor.bookmarkTitle', { line }) }}</span>
    </div>
    <div v-if="note" class="gce-bookmark-tip__note">{{ note }}</div>
    <div class="gce-bookmark-tip__hint">
      {{ note ? t('ui.codeEditor.bookmarkEditHint') : t('ui.codeEditor.bookmarkAddNoteHint') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { CodeEditorBookmarkIcon } from '../../types/form'
import { resolveBookmarkIcon } from './bookmarkPresets'

const props = defineProps<{
  line: number
  note: string
  icon: CodeEditorBookmarkIcon
  color: string
  position: { left: number; top: number }
}>()

const { t } = useI18n()
const iconComponent = computed(() => resolveBookmarkIcon(props.icon))
</script>

<style scoped>
.gce-bookmark-tip {
  position: absolute;
  z-index: 39;
  max-width: 220px;
  padding: 6px 8px;
  border: 1px solid var(--gce-border);
  border-radius: 8px;
  background: var(--gce-bg);
  color: var(--gce-text);
  box-shadow: 0 8px 20px rgb(0 0 0 / 0.14);
  font-size: 12px;
  pointer-events: none;
}

.gce-bookmark-tip__header {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--gce-muted);
  font-size: 11px;
}

.gce-bookmark-tip__icon {
  display: inline-flex;
  align-items: center;
}

.gce-bookmark-tip__note {
  margin-top: 4px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.5;
  color: var(--gce-text);
}

.gce-bookmark-tip__hint {
  margin-top: 4px;
  color: var(--gce-muted);
  font-size: 11px;
}
</style>
