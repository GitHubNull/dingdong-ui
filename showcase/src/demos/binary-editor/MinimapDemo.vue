<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>观察小地图上下两段的字节分布差异：上半部多为 00，下半部多为 FF。</li>
      <li>点击地图下半部或拖动视窗框，网格滚动到对应位置。</li>
      <li>观察边界书签标记；点击工具条地图按钮隐藏后再显示。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :bookmarks="bookmarks" readonly :show-inspector="false" class="h-[320px]" />
    <p>使用场景：快速发现填充区与非零区的边界。小地图是采样概览，并不计算熵、文件类型或漏洞。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryBookmark } from '../../../../src/components/ui/display'

const sample = new Uint8Array(8192)
sample.fill(0xff, 4096)
const bytes = ref(sample)
const bookmarks: BinaryBookmark[] = [{ id: 'boundary', offset: 4096, label: '00 / FF 边界', length: 1 }]
</script>
