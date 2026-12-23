<script setup lang="ts">
import type { ScreenshotTool } from './annotationTypes'

defineProps<{ name: ScreenshotTool | 'finish' | 'watermark' | 'water-drop' }>()
</script>

<template>
  <svg
    class="g-screenshot-annotator__tool-svg"
    viewBox="0 0 16 16"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'select'">
      <path d="M3.5 2.5l8.5 5-4 1.2-1.8 3.8z" />
    </template>
    <template v-else-if="name === 'rect'">
      <rect x="2.5" y="3" width="11" height="10" rx="1" />
    </template>
    <template v-else-if="name === 'ellipse'">
      <ellipse cx="8" cy="8" rx="5.5" ry="4.5" />
    </template>
    <template v-else-if="name === 'arrow'">
      <path d="M2.5 13.5l10.5-10.5" />
      <path d="M7.5 3H13v5.5" />
    </template>
    <template v-else-if="name === 'brush'">
      <path d="M2 11.5c2.5 0 3-6 6-6s3 5 5.5 3" />
      <path d="M11.5 3.5l2-1.5 1 2-1.5 1" />
    </template>
    <template v-else-if="name === 'highlighter'">
      <path d="M9.2 3.3l3.5 3.5-6.4 6.4H2.8V9.7z" />
      <path d="M7.7 4.8l3.5 3.5" />
      <path d="M2.5 13.5h11" />
    </template>
    <template v-else-if="name === 'mosaic'">
      <rect x="2" y="2" width="5" height="5" fill="currentColor" stroke="none" />
      <rect x="9" y="2" width="5" height="5" />
      <rect x="2" y="9" width="5" height="5" />
      <rect x="9" y="9" width="5" height="5" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'blackout'">
      <rect x="2.5" y="3" width="11" height="10" rx="1" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'text'">
      <path d="M3 4V2.5h10V4" />
      <path d="M8 2.5v11" />
      <path d="M6 13.5h4" />
    </template>
    <template v-else-if="name === 'counter'">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v6M6.5 6l1.5-1" />
    </template>
    <template v-else-if="name === 'eraser'">
      <path d="M3 10.5L9.5 4l4 4L8 13.5H5z" />
      <path d="M7 6.5l4 4" />
      <path d="M10 13.5h4" />
    </template>
    <template v-else-if="name === 'magnifier'">
      <circle cx="6.8" cy="6.8" r="4.3" />
      <path d="M10 10l4 4" />
      <path d="M6.8 4.8v4M4.8 6.8h4" />
    </template>
    <template v-else-if="name === 'watermark'">
      <path d="M8 2.5S4.5 6.5 4.5 9a3.5 3.5 0 007 0C11.5 6.5 8 2.5 8 2.5z" />
      <path d="M2 13.5h3M11 13.5h3" />
    </template>
    <template v-else-if="name === 'water-drop'">
      <path d="M8 1.8S4 6.3 4 9.3a4 4 0 008 0C12 6.3 8 1.8 8 1.8z" />
      <path d="M6.2 9.5a1.8 1.8 0 001.8 1.8" />
    </template>
    <template v-else>
      <path d="M2.5 12.5L7 5l4 5 2.5-3" />
      <path d="M11 13h3M12.5 11.5V14.5" />
    </template>
  </svg>
</template>
