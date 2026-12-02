<script setup lang="ts">
import { computed } from 'vue'
import { thumbShapes } from '../registry/thumbs'
import type { ThumbKind } from '../registry/thumbs'

const props = defineProps<{ kind: ThumbKind }>()

const shapes = computed(() => thumbShapes[props.kind] ?? thumbShapes.generic)
</script>

<template>
  <div class="thumb" aria-hidden="true">
    <svg viewBox="0 0 200 120" fill="none">
      <template v-for="(s, i) in shapes" :key="i">
        <rect
          v-if="s.kind === 'rect'"
          :x="s.x"
          :y="s.y"
          :width="s.width"
          :height="s.height"
          :rx="s.radius"
          :fill="s.filled ? 'currentColor' : 'none'"
          :fill-opacity="s.filled ? 0.22 : undefined"
        />
        <circle
          v-else-if="s.kind === 'circle'"
          :cx="s.cx"
          :cy="s.cy"
          :r="s.r"
          :fill="s.filled ? 'currentColor' : 'none'"
          :fill-opacity="s.filled ? 0.22 : undefined"
        />
        <line v-else-if="s.kind === 'line'" :x1="s.x1" :y1="s.y1" :x2="s.x2" :y2="s.y2" />
        <path v-else :d="s.d" />
      </template>
    </svg>
  </div>
</template>

<style scoped>
.thumb {
  position: relative;
  aspect-ratio: 8 / 5;
  overflow: hidden;
  border-radius: 0.75rem;
  background-color: #0b1220;
  color: #64748b;
}

.thumb::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgb(148 163 184 / 0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(148 163 184 / 0.08) 1px, transparent 1px);
  background-size: 22px 22px;
}

.thumb::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 30% 20%, rgb(59 130 246 / 0.22), transparent 60%);
}

.thumb svg {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  padding: 14px;
  box-sizing: border-box;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
}
</style>
