<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点帧头，核对 DE AD BE EF；点长度，在 BE 的 UInt16 行核对 24。</li>
      <li>点载荷选择 8–15（PING;OK!），点击 ASCII 的 P 输入 R，载荷变 RING;OK!。</li>
      <li>复核长度仍为 32 B，再 Ctrl+Z 恢复。格式解析、长度字段和校验重算由宿主负责。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(0, 3)">帧头 0–3</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(4)">长度字段 4–5</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(8, 15)">载荷 8–15</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" :highlights="fields" :show-minimap="false" class="h-[460px]" />
    <p>载荷：{{ payload }}；总长度：{{ bytes.length }} B。使用场景：固定布局协议帧的人工检查和小范围修改。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryHighlightRange } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const sample = new Uint8Array(32)
sample.set([0xde, 0xad, 0xbe, 0xef], 0)
new DataView(sample.buffer).setUint16(4, 24, false)
sample.set(new TextEncoder().encode('PING;OK!'), 8)
const bytes = ref(sample)
const payload = computed(() => new TextDecoder().decode(bytes.value.slice(8, 16)))
const fields: BinaryHighlightRange[] = [
  { start: 0, end: 3, color: 'blue', label: '魔数' },
  { start: 4, end: 5, color: 'amber', label: 'BE UInt16 长度' },
  { start: 8, end: 15, color: 'green', label: 'ASCII 载荷' }
]
</script>
