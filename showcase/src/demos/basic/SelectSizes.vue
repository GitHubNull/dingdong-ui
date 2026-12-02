<template>
  <div class="flex flex-wrap items-end gap-4">
    <div class="w-40">
      <GSelect v-model="small" size="small" :options="options" aria-label="small" />
    </div>
    <div class="w-44">
      <GSelect v-model="medium" size="medium" :options="options" aria-label="medium" />
    </div>
    <div class="w-48">
      <GSelect v-model="large" size="large" :options="options" aria-label="large" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GSelect } from '../../../../src/components/ui/basic/index.ts'

const options = [
  { label: '选项一', value: 'one' },
  { label: '选项二', value: 'two' },
  { label: '选项三（禁用）', value: 'three', disabled: true }
]

const small = ref('one')
const medium = ref('two')
const large = ref('one')
</script>
