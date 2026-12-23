<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg
    viewBox="0 0 20 20"
    width="17"
    height="17"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'dir-none'">
      <path d="M3 10h14" />
      <path d="M3 8v4M17 8v4" opacity="0.45" />
    </template>
    <template v-else-if="name === 'dir-single'">
      <path d="M2.5 10h14" />
      <path d="M12.5 5.5L17 10l-4.5 4.5" />
    </template>
    <template v-else-if="name === 'dir-both'">
      <path d="M3 10h14" />
      <path d="M6.5 6.5L3 10l3.5 3.5M13.5 6.5L17 10l-3.5 3.5" />
    </template>
    <template v-else-if="name === 'head-triangle'">
      <path d="M2.5 10H12" />
      <path d="M11 5.5L17 10l-6 4.5z" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'head-circle'">
      <path d="M2.5 10H10.5" />
      <circle cx="14" cy="10" r="3.4" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'head-square'">
      <path d="M2.5 10H10" />
      <rect x="10.5" y="6.5" width="7" height="7" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'style-straight'">
      <path d="M4 16L16 4" />
      <path d="M10 4h6v6" />
    </template>
    <template v-else-if="name === 'style-curve'">
      <path d="M3 15.5C7 4 13 4 16.5 11" />
      <path d="M11.5 10.5l5 1.2 1.2-5" />
    </template>
    <template v-else-if="name === 'style-polyline'">
      <path d="M3 16V6h8v7h5" />
      <path d="M13.5 10.5l3 2.5-3 2.5" />
    </template>
    <template v-else-if="name === 'align-left'">
      <path d="M3 4.5h14M3 8h9M3 11.5h14M3 15h9" />
    </template>
    <template v-else-if="name === 'align-center'">
      <path d="M3 4.5h14M5.5 8h9M3 11.5h14M5.5 15h9" />
    </template>
    <template v-else-if="name === 'align-right'">
      <path d="M3 4.5h14M8 8h9M3 11.5h14M8 15h9" />
    </template>
  </svg>
</template>
