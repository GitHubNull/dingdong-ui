<template>
  <div class="flex flex-wrap items-end gap-4">
    <div class="w-36">
      <GNumberInput v-model="small" size="small" />
    </div>
    <div class="w-44">
      <GNumberInput v-model="medium" size="medium" />
    </div>
    <div class="w-52">
      <GNumberInput v-model="large" size="large" />
    </div>
    <div class="w-44">
      <GNumberInput v-model="locked" disabled />
    </div>
  </div>
  <div class="mt-4 flex flex-wrap items-end gap-4">
    <div class="w-44">
      <GNumberInput v-model="withUnit">
        <template #suffix>
          <span class="pr-1 text-xs text-gray-400">kg</span>
        </template>
      </GNumberInput>
    </div>
    <div class="w-44">
      <GNumberInput v-model="withPrefix">
        <template #prefix>
          <span class="pl-1 text-xs text-gray-400">¥</span>
        </template>
      </GNumberInput>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GNumberInput } from '../../../../src/components/ui/basic/index.ts'

const small = ref(1)
const medium = ref(2)
const large = ref(3)
const locked = ref(4)
const withUnit = ref(5)
const withPrefix = ref(6)
</script>
