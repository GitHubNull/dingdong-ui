<template>
  <div class="g-textarea__gutter" aria-hidden="true" @mousedown.prevent>
    <div class="g-textarea__gutter-inner" :style="{ transform: `translateY(${-scrollTop}px)` }">
      <div
        v-for="(line, rowIndex) in lineNumbers"
        :key="line"
        class="g-textarea__gutter-row"
        :style="{ height: `${lineHeights[rowIndex] || lineHeight}px` }"
      >{{ line }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  lineCount: number
  lineHeights: number[]
  lineHeight: number
  scrollTop: number
}>()

const lineNumbers = computed(() => Array.from({ length: props.lineCount }, (_, i) => i + 1))
</script>

<style scoped>
.g-textarea__gutter {
  flex: none;
  position: relative;
  width: var(--g-textarea-gutter-width, 32px);
  overflow: hidden;
  border-right: 1px solid rgb(var(--c-gray-100, 243 244 246));
  user-select: none;
}

.g-textarea__gutter-inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding-top: 8px;
  will-change: transform;
}

.g-textarea__gutter-row {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  box-sizing: border-box;
  padding: 0 6px 0 2px;
  font-size: 0.75rem;
  line-height: 1.25rem;
  color: rgb(var(--c-gray-400, 156 163 175));
  font-variant-numeric: tabular-nums;
}
</style>
