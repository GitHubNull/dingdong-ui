<template>
  <pre class="g-textarea__mirror" :class="{ 'g-textarea__mirror--disabled': disabled }" aria-hidden="true"><div class="g-textarea__mirror-content" :style="contentStyle"><div
    v-for="(line, lineIndex) in lines"
    :key="lineIndex"
    class="g-textarea__mirror-line"
  ><span v-for="(piece, pieceIndex) in linePieces[lineIndex]" :key="pieceIndex" :class="{ 'g-textarea__mirror-invisible': piece.invisible }">{{ piece.text }}</span><span v-if="showInvisible && lineIndex < lines.length - 1" class="g-textarea__mirror-eol">↵</span></div></div></pre>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { buildMirrorPieces, mirrorLines } from './mirrorPieces'

const props = defineProps<{
  text: string
  showInvisible: boolean
  tabSize: number
  scrollTop: number
  scrollLeft: number
  editorWidth: number
  disabled?: boolean
}>()

const lines = computed(() => mirrorLines(props.text))

const linePieces = computed(() =>
  lines.value.map(line => buildMirrorPieces(line, props.showInvisible, props.tabSize))
)

const contentStyle = computed(() => ({
  transform: `translate(${-props.scrollLeft}px, ${-props.scrollTop}px)`,
  width: props.editorWidth > 0 ? `${props.editorWidth}px` : '100%'
}))
</script>

<style scoped>
.g-textarea__mirror {
  position: absolute;
  inset: 0;
  z-index: 1;
  margin: 0;
  overflow: hidden;
  pointer-events: none;
  font-family: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  tab-size: 8;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
  color: rgb(var(--c-gray-700, 55 65 81));
}

.g-textarea__mirror--disabled {
  color: rgb(var(--c-gray-400, 156 163 175));
}

.g-textarea__mirror-content {
  box-sizing: border-box;
  min-width: 100%;
  padding: 8px 12px;
  will-change: transform;
}

.g-textarea__mirror-line {
  min-height: 1.25rem;
}

.g-textarea__mirror-invisible {
  color: rgb(var(--c-gray-400, 156 163 175));
}

.g-textarea__mirror-eol {
  display: inline-block;
  width: 0;
  overflow: visible;
  color: rgb(var(--c-gray-400, 156 163 175));
  opacity: 0.75;
}
</style>
