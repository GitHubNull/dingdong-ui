<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击 PNG Signature，选择 0–7（8 B），Hex 与 ASCII 同时选中。</li>
      <li>悬停字段字节查看标签；点击 Width 后，在 Inspector 切 BE，UInt32 为 1。</li>
      <li>点击 IEND，选择 59–66；尾部短行保持列宽，不补不存在的字节。</li>
    </ol>
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-gray-500">外部已解析字段：</span>
      <button
        v-for="field in PNG_FIELDS"
        :key="field.id"
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2 py-1 text-gray-700 hover:border-blue-400 hover:bg-blue-50"
        @click="focusField(field)"
      >
        {{ field.label }} (0x{{ field.start.toString(16).toUpperCase() }}..0x{{ field.end.toString(16).toUpperCase() }})
      </button>
    </div>

    <GBinaryEditor
      ref="editorRef"
      v-model="pngBytes"
      :highlights="PNG_FIELDS"
      :bytes-per-line="16"
      :show-minimap="false"
      readonly
      class="h-[460px] w-full"
    />
    <p>使用场景：展示解析器输出的字段目录。高亮只接收范围、颜色与标签，不执行 PNG 或 Templates 解析。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryHighlightRange } from '../../../../src/components/ui/display'

interface EditorExpose {
  selectRange: (start: number, end: number) => void
}

const editorRef = ref<EditorExpose | null>(null)

// 标准 1×1 PNG 字节序列
const pngBytes = ref<Uint8Array>(new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
  0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
  0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82
]))

const PNG_FIELDS: BinaryHighlightRange[] = [
  { id: 'sig', start: 0, end: 7, color: 'blue', label: 'PNG Signature' },
  { id: 'ihdr-len', start: 8, end: 11, color: 'amber', label: 'IHDR Length (13)' },
  { id: 'ihdr-type', start: 12, end: 15, color: 'green', label: 'Chunk Type (IHDR)' },
  { id: 'width', start: 16, end: 19, color: 'violet', label: 'Width (BE UInt32)' },
  { id: 'height', start: 20, end: 23, color: 'cyan', label: 'Height (BE UInt32)' },
  { id: 'iend', start: 59, end: 66, color: 'red', label: 'IEND Trailer' }
]

function focusField(field: BinaryHighlightRange) {
  editorRef.value?.selectRange(field.start, field.end)
}
</script>
