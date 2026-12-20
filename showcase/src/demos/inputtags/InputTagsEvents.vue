<template>
  <div class="space-y-2">
    <GInputTags
      v-model="tags"
      class="max-w-xl"
      :placeholder="t('输入标签后回车，观察事件日志…', 'Add tags and watch the event log...')"
      :aria-label="t('事件日志标签输入', 'Event log tag input')"
      @add="onAdd"
      @remove="onRemove"
    />
    <div v-if="tags.length" class="max-w-xl rounded border border-gray-200 bg-white p-3">
      <p class="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
        <DdHistory size="14" />
        {{ t('事件日志（最近 5 条）', 'Event log (latest 5)') }}
      </p>
      <p v-for="(entry, index) in log" :key="`${entry}-${index}`" class="mb-1 text-xs text-gray-600">{{ entry }}</p>
      <p v-if="log.length === 0" class="text-xs text-gray-400">{{ t('暂无事件', 'No events yet') }}</p>
    </div>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Events 节：@add 回传 { value }，@remove 回传 { value, index }；每次变更记录最近 5 条。', 'Official Events: @add emits { value } and @remove emits { value, index }; the latest 5 entries are kept.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdHistory } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GInputTags } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const tags = ref<string[]>(['Vue'])
const log = ref<string[]>([])

function onAdd(event: { value: string }): void {
  log.value = [t(`添加："${event.value}"`, `Added: "${event.value}"`), ...log.value].slice(0, 5)
}

function onRemove(event: { value: string; index: number }): void {
  log.value = [
    t(`移除："${event.value}"（位置 ${event.index}）`, `Removed: "${event.value}" at index ${event.index}`),
    ...log.value
  ].slice(0, 5)
}
</script>
