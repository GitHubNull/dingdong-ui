<!--
  逐行复制按钮（行尾右缘悬停显示）：
  从行号槽迁移到查看器右侧，sticky 钉在横向滚动视口右缘，不遮挡行号与书签图标。
-->
<template>
  <button
    type="button"
    class="g-http-view__copy"
    :class="{ 'g-http-view__copy--done': copied }"
    :title="t('ui.httpViewer.copyLine')"
    :aria-label="t('ui.httpViewer.copyLine')"
    :data-testid="props.testid"
    @click.stop="onCopy"
  >
    <DdCheck v-if="copied" size="12" />
    <DdCopy v-else size="12" />
  </button>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdCopy } from '../icon/ddCompatIcons'
import { copyHttpText } from './httpUtils/httpClipboard'

const props = withDefaults(defineProps<{ text: string; testid?: string }>(), { testid: 'copy-line' })
const emit = defineEmits<{ copied: [text: string] }>()

const { t } = useI18n()
const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function onCopy(): Promise<void> {
  const ok = await copyHttpText(props.text)
  if (!ok) return
  copied.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { copied.value = false }, 1200)
  emit('copied', props.text)
}

onUnmounted(() => clearTimeout(resetTimer))
</script>

<style scoped>
.g-http-view__copy {
  position: sticky;
  right: 2px;
  margin-left: auto;
  align-self: center;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 4px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-400, 156 163 175));
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition: opacity 0.12s;
}

.g-http-view__copy:hover {
  background: rgb(var(--c-gray-200, 229 231 235));
  color: rgb(var(--c-blue-600, 37 99 235));
}

.g-http-view__copy:focus-visible {
  opacity: 1;
  pointer-events: auto;
}

.g-http-view__copy--done {
  opacity: 1;
  pointer-events: auto;
  color: rgb(var(--c-green-600, 22 163 74));
}
</style>
