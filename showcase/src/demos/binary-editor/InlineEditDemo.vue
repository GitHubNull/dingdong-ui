<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>双击第一个 Hex 字节 10，输入 FF，Enter 提交并前进。</li>
      <li>再次双击输入 7F，点击别处：提交但不自动前进。</li>
      <li>双击后修改输入再按 Esc：取消本次修改；Tab 与 Enter 一样提交前进。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>实际首字节：{{ bytes[0].toString(16).padStart(2, '0').toUpperCase() }}。使用场景：定位后准确改一个字节；输入仅保留最多两位 Hex。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array([0x10, 0x20, 0x30, 0x40, 0x50, 0x60, 0x70, 0x80]))
</script>
