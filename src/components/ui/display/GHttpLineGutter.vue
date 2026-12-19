<template>
  <span class="g-http-view__gutter">
    <span class="g-http-view__gutter-num">{{ lineNumber }}</span>
    <button
      v-if="copyable"
      type="button"
      class="g-http-view__copy"
      :class="{ 'g-http-view__copy--done': copied }"
      :title="t('ui.httpViewer.copyLine')"
      :aria-label="t('ui.httpViewer.copyLine')"
      data-testid="copy-line"
      @click.stop="onCopy"
    >
      <RiCheckLine v-if="copied" size="12" />
      <RiFileCopyLine v-else size="12" />
    </button>
  </span>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiCheckLine, RiFileCopyLine } from '@remixicon/vue'
import { copyHttpText } from './httpUtils/httpClipboard'

const props = withDefaults(defineProps<{
  lineNumber: number
  text: string
  copyable?: boolean
}>(), {
  copyable: true
})

const emit = defineEmits<{
  copied: [lineNumber: number, text: string]
}>()

const { t } = useI18n()
const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function onCopy(): Promise<void> {
  const ok = await copyHttpText(props.text)
  if (!ok) return
  copied.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { copied.value = false }, 1200)
  emit('copied', props.lineNumber, props.text)
}

onUnmounted(() => clearTimeout(resetTimer))
</script>

<style scoped src="./GHttpView.styles.css"></style>
