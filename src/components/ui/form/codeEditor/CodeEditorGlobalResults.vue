<template>
  <div class="gce-global-results" data-testid="gce-global-results">
    <div class="gce-global-results__summary">
      {{ t('ui.codeEditor.globalResultCount', { count: matches.length, tabs: tabCount }) }}
    </div>
    <div v-if="matches.length" class="gce-global-results__list">
      <button
        v-for="(item, index) in matches"
        :key="`${item.tabId}-${item.start}-${index}`"
        type="button"
        class="gce-global-results__item"
        :class="{ 'gce-global-results__item--active': index === activeIndex }"
        :data-testid="`gce-global-match-${index}`"
        @click="emit('select', index)"
      >
        <span class="gce-global-results__tab">{{ item.tabLabel }}</span>
        <span class="gce-global-results__pos">{{ item.line }}:{{ item.column }}</span>
        <span class="gce-global-results__preview">{{ item.preview }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { GlobalTabMatch } from './globalTabSearch'

const props = defineProps<{
  matches: GlobalTabMatch[]
  activeIndex: number
}>()

const emit = defineEmits<{ select: [index: number] }>()
const { t } = useI18n()
const tabCount = computed(() => new Set(props.matches.map(m => m.tabId)).size)
</script>

<style scoped>
.gce-global-results {
  margin-top: 2px;
  border-top: 1px dashed var(--gce-border);
  padding-top: 4px;
}

.gce-global-results__summary {
  font-size: 11px;
  color: var(--gce-muted);
  margin-bottom: 3px;
}

.gce-global-results__list {
  max-height: 140px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.gce-global-results__item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--gce-text);
  font-family: var(--gce-font-family);
  font-size: 11px;
  text-align: left;
  cursor: pointer;
}

.gce-global-results__item:hover,
.gce-global-results__item--active {
  background: var(--gce-menu-active-bg);
  border-color: var(--gce-accent);
}

.gce-global-results__tab {
  flex: none;
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 4px;
  border-radius: 3px;
  background: var(--gce-surface);
  color: var(--gce-accent);
}

.gce-global-results__pos {
  flex: none;
  color: var(--gce-muted);
}

.gce-global-results__preview {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre;
}
</style>
