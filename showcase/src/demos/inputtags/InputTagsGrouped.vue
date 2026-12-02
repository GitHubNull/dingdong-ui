<template>
  <GInputTags
    v-model="grouped"
    class="max-w-xl"
    typeahead
    :suggestions="groupedSuggestions"
    option-group-label="label"
    option-group-children="items"
    placeholder="输入关键字，建议按分组展示" aria-label="分组建议标签输入"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GInputTags } from '../../../../src/components/ui/form/index.ts'

const grouped = ref<string[]>([])
const groupedSuggestions = ref([
  { label: '前端框架', items: ['Vue', 'React', 'Svelte', 'Angular'] },
  { label: '构建工具', items: ['Vite', 'Webpack', 'Rollup', 'esbuild'] },
  { label: '测试工具', items: ['Vitest', 'Jest', 'Cypress', 'Playwright'] }
])
</script>
