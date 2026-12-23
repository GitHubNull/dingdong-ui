<template>
  <div class="gce-tabs" role="tablist" :aria-label="t('ui.codeEditor.addTab')">
    <div
      v-for="tab in tabs"
      :key="tab.id"
      class="gce-tab"
      :class="{ 'gce-tab--active': tab.id === activeTabId }"
      role="tab"
      :aria-selected="tab.id === activeTabId"
      :data-tab-id="tab.id"
      :title="tab.label"
      @click="emit('select', tab.id)"
      @dblclick.stop="startRename(tab)"
    >
      <input
        v-if="renamingId === tab.id"
        ref="renameInputRef"
        v-model="renameValue"
        class="gce-tab__input"
        type="text"
        @click.stop
        @keydown.enter.prevent="commitRename"
        @keydown.esc.prevent="renamingId = ''"
        @blur="commitRename"
      />
      <span v-else class="gce-tab__label">{{ tab.label }}</span>
      <button
        v-if="tabs.length > 1"
        type="button"
        class="gce-tab__close"
        :title="t('ui.codeEditor.closeTab')"
        :aria-label="`${t('ui.codeEditor.closeTab')} ${tab.label}`"
        :data-testid="`gce-tab-close-${tab.id}`"
        @click.stop="emit('close', tab.id)"
      >
        ×
      </button>
    </div>
    <button
      type="button"
      class="gce-tab__add"
      :disabled="tabs.length >= maxTabs || disabled"
      :title="tabs.length >= maxTabs ? t('ui.codeEditor.maxTabsLimitTip', { max: maxTabs }) : t('ui.codeEditor.addTab')"
      :aria-label="t('ui.codeEditor.addTab')"
      data-testid="gce-tab-add"
      @click="emit('add')"
    >
      +
    </button>
    <span class="gce-tabs__count">{{ tabs.length }}/{{ maxTabs }}</span>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { CodeEditorTab } from '../../types/form'

const props = defineProps<{
  tabs: CodeEditorTab[]
  activeTabId: string
  maxTabs: number
  disabled?: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
  add: []
  close: [id: string]
  rename: [id: string, label: string]
}>()

const { t } = useI18n()
const renamingId = ref('')
const renameValue = ref('')
const renameInputRef = ref<HTMLInputElement[]>()

function startRename(tab: CodeEditorTab): void {
  if (props.disabled) return
  renamingId.value = tab.id
  renameValue.value = tab.label
  void nextTick(() => {
    const el = Array.isArray(renameInputRef.value) ? renameInputRef.value[0] : renameInputRef.value
    el?.focus()
    el?.select()
  })
}

function commitRename(): void {
  if (!renamingId.value) return
  const id = renamingId.value
  const value = renameValue.value
  renamingId.value = ''
  if (value.trim()) emit('rename', id, value)
}
</script>

<style scoped>
.gce-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
  overflow-x: auto;
  padding: 3px 6px 0;
  border-bottom: 1px solid var(--gce-border);
  background: var(--gce-surface);
  scrollbar-width: thin;
}

.gce-tab {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 180px;
  min-width: 0;
  height: 26px;
  padding: 0 6px 0 10px;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 6px 6px 0 0;
  color: var(--gce-muted);
  font-size: 12px;
  cursor: pointer;
  user-select: none;
}

.gce-tab--active {
  background: var(--gce-bg);
  border-color: var(--gce-border);
  color: var(--gce-text);
  font-weight: 500;
}

.gce-tab__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gce-tab__input {
  width: 96px;
  border: 1px solid var(--gce-accent);
  border-radius: 3px;
  background: var(--gce-bg);
  color: var(--gce-text);
  font-size: 12px;
  outline: none;
}

.gce-tab__close {
  flex: none;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--gce-muted);
  font-size: 13px;
  line-height: 14px;
  cursor: pointer;
}

.gce-tab__close:hover {
  background: var(--gce-menu-active-bg);
  color: var(--gce-text);
}

.gce-tab__add {
  flex: none;
  width: 24px;
  height: 24px;
  margin-bottom: 2px;
  border: 1px solid var(--gce-border);
  border-radius: 5px;
  background: transparent;
  color: var(--gce-muted);
  font-size: 14px;
  cursor: pointer;
}

.gce-tab__add:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.gce-tabs__count {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  color: var(--gce-muted);
  font-size: 11px;
}
</style>
