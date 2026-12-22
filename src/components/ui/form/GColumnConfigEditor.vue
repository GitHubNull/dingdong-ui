<template>
  <div class="column-list" :style="densityStyle" :data-density="density">
    <div
      v-for="column in columns"
      :key="column.key"
      class="column-item"
    >
      <div class="column-info">
        <div class="column-name">
          {{ column.label }}
          <span v-if="isRequired(column.key)" class="required-badge">{{ t('common.required') }}</span>
        </div>
        <div class="column-key">{{ column.key }}</div>
        <div v-if="column.description" class="column-description">
          {{ column.description }}
        </div>
      </div>

      <div class="column-controls">
        <label class="visibility-toggle" :class="{ disabled: isRequired(column.key) }">
          <input
            type="checkbox"
            :checked="visibleColumns[column.key] !== false"
            :disabled="isRequired(column.key)"
            @change="emit('toggle', column.key, $event)"
          />
          <span class="toggle-text">
            {{ isRequired(column.key) ? t('common.required') : t('common.show') }}
          </span>
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

const { t } = useI18n()

interface ColumnConfigItem {
  key: string
  label: string
  description?: string
}

interface Props {
  density?: ControlDensity
  columns: readonly ColumnConfigItem[]
  visibleColumns: Readonly<Record<string, boolean>>
  requiredColumns: readonly string[]
}

interface Emits {
  (event: 'toggle', key: string, changeEvent: Event): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-column-config-editor')

const isRequired = (key: string) => props.requiredColumns.includes(key)
</script>

<style scoped>
.column-list {
  border: 1px solid rgb(var(--c-slate-200, 226 232 240));
  border-radius: 6px;
  background: rgb(var(--c-slate-50, 248 250 252));
}

.column-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-bottom: 1px solid rgb(var(--c-slate-200, 226 232 240));
  background: rgb(var(--c-white, 255 255 255));
  transition: all 0.15s ease;
}

.column-item:last-child {
  border-bottom: none;
}

.column-item:hover {
  background: rgb(var(--c-slate-50, 248 250 252));
}

.column-info {
  flex: 1;
  min-width: 0;
}

.column-name {
  font-weight: 500;
  color: rgb(var(--c-gray-700, 55 65 81));
  margin-bottom: 0.25rem;
}

.column-key {
  font-size: 0.75rem;
  color: rgb(var(--c-gray-500, 107 114 128));
  font-family: 'Courier New', monospace;
}

.column-description {
  font-size: 0.75rem;
  color: rgb(var(--c-gray-400, 156 163 175));
  margin-top: 0.25rem;
  line-height: 1.3;
}

.column-controls {
  display: flex;
  align-items: center;
}

.visibility-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.toggle-text {
  font-size: 0.875rem;
  color: rgb(var(--c-gray-700, 55 65 81));
}

.visibility-toggle.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.visibility-toggle.disabled input[type="checkbox"] {
  cursor: not-allowed;
}

.visibility-toggle.disabled .toggle-text {
  color: rgb(var(--c-gray-400, 156 163 175));
  font-weight: 500;
}

.column-list[data-density] .column-item {
  padding: var(--g-column-config-editor-density-py) var(--g-column-config-editor-density-px);
  gap: var(--g-column-config-editor-density-gap);
}

.column-list[data-density] .visibility-toggle {
  gap: var(--g-column-config-editor-density-gap);
}

.required-badge {
  display: inline-block;
  margin-left: 0.5rem;
  padding: 0.125rem 0.375rem;
  background: rgb(var(--c-red-500, 239 68 68));
  color: rgb(var(--c-white, 255 255 255));
  font-size: 0.625rem;
  font-weight: 600;
  border-radius: 0.25rem;
  text-transform: uppercase;
}
</style>
