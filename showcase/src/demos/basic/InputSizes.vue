<template>
  <div class="flex flex-wrap items-end gap-4">
    <div class="w-36">
      <GInput v-model="sm" size="sm" placeholder="sm" />
    </div>
    <div class="w-40">
      <GInput v-model="md" size="md" placeholder="md" />
    </div>
    <div class="w-48">
      <GInput v-model="lg" size="lg" placeholder="lg" />
    </div>
  </div>
  <div class="mt-4 flex flex-wrap items-end gap-4">
    <div class="w-48">
      <GInput v-model="locked" size="sm" disabled placeholder="disabled sm" />
    </div>
    <div class="w-56">
      <GInput v-model="view" size="lg" readonly suffix-icon="fas fa-eye" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const sm = ref('')
const md = ref('')
const lg = ref('')
const locked = ref('禁用状态')
const view = ref('只读值')
</script>
