<template>
  <pre class="gce-hl" aria-hidden="true"><div class="gce-hl__content" :style="contentStyle"><div
    v-for="(line, lineIndex) in lines"
    :key="lineIndex"
    class="gce-hl__line"
    :class="{ 'gce-hl__line--wrap': softWrap }"
  ><span v-for="(piece, pieceIndex) in allPieces[lineIndex]" :key="pieceIndex" :class="piece.className" :style="piece.backgroundColor ? { backgroundColor: piece.backgroundColor } : undefined">{{ piece.text }}</span><span v-if="foldedSet.has(lineIndex)" class="gce-hl__fold-ellipsis"> ⋯ </span><span v-if="showInvisible && lineIndex < lines.length - 1" class="gce-hl__eol">↵</span></div></div></pre>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { tokenize } from './highlight'
import { mapMatchesToLines, type SearchMatch } from './search'
import { mapHighlightsToLines } from './highlightRanges'
import type { CodeEditorHighlightRange } from '../../types/form'
import { buildLinePieces } from './renderPieces'

const props = defineProps<{
  code: string
  language: string
  softWrap: boolean
  showInvisible: boolean
  tabSize: number
  matches: SearchMatch[]
  currentMatchIndex: number
  highlights: CodeEditorHighlightRange[]
  scrollTop: number
  scrollLeft: number
  editorWidth: number
  foldedViewLines?: number[]
}>()

const foldedSet = computed(() => new Set(props.foldedViewLines ?? []))

const lines = computed(() => props.code.split('\n'))
const tokensByLine = computed(() => tokenize(props.code, props.language))
const matchSegmentsByLine = computed(() => mapMatchesToLines(props.code, props.matches, props.currentMatchIndex))
const highlightSegmentsByLine = computed(() => mapHighlightsToLines(props.code, props.highlights))
const allPieces = computed(() => {
  const linesValue = lines.value
  const tokensValue = tokensByLine.value
  const matchesValue = matchSegmentsByLine.value
  const highlightsValue = highlightSegmentsByLine.value
  return linesValue.map((line, index) => buildLinePieces(
    line,
    tokensValue[index] || [],
    matchesValue[index] || [],
    props.showInvisible,
    props.tabSize,
    highlightsValue[index] || []
  ))
})

const contentStyle = computed(() => ({
  transform: `translate(${-props.scrollLeft}px, ${-props.scrollTop}px)`,
  width: props.editorWidth > 0 ? `${props.editorWidth}px` : '100%'
}))
</script>

<style scoped>
.gce-hl {
  position: absolute;
  inset: 0;
  margin: 0;
  overflow: hidden;
  pointer-events: none;
  font-family: var(--gce-font-family);
  font-size: var(--gce-font-size);
  line-height: var(--gce-line-height);
  tab-size: var(--gce-tab-size);
  color: var(--gce-text);
  font-variant-ligatures: none;
}

.gce-hl__content {
  box-sizing: border-box;
  min-width: 100%;
  padding: var(--gce-pad-y) var(--gce-pad-x);
  will-change: transform;
}

.gce-hl__line {
  white-space: pre;
  min-height: var(--gce-line-height);
  line-height: var(--gce-line-height);
}

.gce-hl__line--wrap {
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
}

.gce-hl__invisible {
  color: var(--gce-muted);
}

.gce-hl__eol {
  display: inline-block;
  width: 0;
  overflow: visible;
  color: var(--gce-muted);
  opacity: 0.75;
}

.gce-hl__fold-ellipsis {
  color: var(--gce-accent);
  font-weight: 600;
}

.gce-hl__mark {
  background: var(--gce-search-bg);
  border-radius: 2px;
}

.gce-hl__mark--active {
  background: var(--gce-search-active-bg);
  box-shadow: inset 0 0 0 1px var(--gce-accent);
}

.gce-hl__tok--keyword {
  color: var(--gce-tok-keyword);
}

.gce-hl__tok--string {
  color: var(--gce-tok-string);
}

.gce-hl__tok--number {
  color: var(--gce-tok-number);
}

.gce-hl__tok--comment {
  color: var(--gce-tok-comment);
  font-style: italic;
}

.gce-hl__tok--tag {
  color: var(--gce-tok-tag);
}

.gce-hl__tok--attr {
  color: var(--gce-tok-attr);
}

.gce-hl__tok--property {
  color: var(--gce-tok-property);
}

.gce-hl__tok--selector {
  color: var(--gce-tok-selector);
}

.gce-hl__tok--function {
  color: var(--gce-tok-function);
}

.gce-hl__tok--boolean {
  color: var(--gce-tok-boolean);
}

.gce-hl__tok--operator {
  color: var(--gce-tok-operator);
}

.gce-hl__tok--punctuation {
  color: var(--gce-tok-punctuation);
}

.gce-hl__tok--meta {
  color: var(--gce-tok-meta);
}

.gce-hl__tok--variable {
  color: var(--gce-tok-property);
}

.gce-hl__tok--regexp {
  color: var(--gce-tok-number);
}
</style>
