<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>初始为空：出现「请先选择需要查看的文件」，没有字节网格。</li>
      <li>点击载入，宿主提供 4 B；点击清空，重新进入空态。</li>
      <li>空态不能键入追加字节；实际加载进度应由宿主另外呈现。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="load">载入 4 B</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="clear">清空</button>
    </div>
    <GBinaryEditor v-model="bytes" empty-text="请先选择需要查看的文件" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>使用场景：尚未选择文件或文件确实为 0 B。自定义 emptyText 只改变提示，不提供文件选择/读取能力。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array(0))

function load() {
  bytes.value = new Uint8Array([0x4d, 0x5a, 0, 0xff])
}

function clear() {
  bytes.value = new Uint8Array(0)
}
</script>
