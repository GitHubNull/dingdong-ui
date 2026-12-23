<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击或拖选，观察 select 的 cursor / range；再输入 AA，观察 edit 补丁。</li>
      <li>Ctrl+Z / Ctrl+Y，查看来源 undo / redo 与相应 old/new 字节。</li>
      <li>点击快照，再由宿主换文档：网格接受新数据，撤销历史重置。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="readSnapshot">getBytes() 快照</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="replaceDocument">宿主换文档</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.focus()">focus() 网格</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" @select="onSelect" @change="onChange" />
    <p class="break-all">select：{{ selectionSummary || '尚未选择' }}</p>
    <p class="break-all">快照：{{ snapshot || '尚未读取' }}；v-model 长度：{{ bytes.length }} B</p>
    <ul class="list-disc break-all pl-5"><li v-for="(item, i) in changes" :key="i">{{ item }}</li></ul>
    <p>使用场景：驱动保存按钮和补丁审计。source 模式通过 write 回调写回，不能把这里的内存 v-model 事件当作落盘确认。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor, formatBytesAsHex } from '../../../../src/components/ui/display'
import type { BinaryByteRange, BinaryChangeEvent } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new Uint8Array([0x4d, 0x5a, 0x90, 0, 1, 2, 3, 4]))
const selectionSummary = ref('')
const snapshot = ref('')
const changes = ref<string[]>([])

function readSnapshot() {
  snapshot.value = formatBytesAsHex(editor.value?.getBytes() ?? new Uint8Array())
}

function replaceDocument() {
  bytes.value = new Uint8Array([0x12, 0x34, 0x56, 0x78])
}

function onSelect(payload: { cursor: number; range: BinaryByteRange | null }) {
  selectionSummary.value = JSON.stringify(payload)
}

function onChange(event: BinaryChangeEvent) {
  const text = event.patches.map((patch) => `offset=${patch.offset} ${formatBytesAsHex(patch.oldBytes)} → ${formatBytesAsHex(patch.newBytes)}`).join('; ')
  changes.value = [`${event.source}: ${text}`, ...changes.value].slice(0, 6)
}
</script>
