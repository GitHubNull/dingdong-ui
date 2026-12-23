<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点 UTF-8 你好，看 UTF-8 行为「你好」；ASCII 区显示这些编码字节的点号。</li>
      <li>点 UTF-16LE AB，保持 LE，UTF-16 行为 AB；切 BE 得到不同字符。</li>
      <li>点长文本，UTF-8 只显示前 24 字节；零终止也会结束预览。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button v-for="item in fields" :key="item.offset" type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(item.offset)">{{ item.label }} · {{ item.offset }}</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-minimap="false" class="h-[460px]" />
    <p>使用场景：识别短字段编码。最多 24 字节而非 24 个字符；截断多字节序列可能出现替换字符，不是无损文本导出。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const sample = new Uint8Array(72)
sample.set(new TextEncoder().encode('你好'), 0)
sample.set([0x41, 0, 0x42, 0, 0, 0], 16)
sample.set(new TextEncoder().encode('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 32)
const bytes = ref(sample)
const fields = [{ offset: 0, label: 'UTF-8 你好' }, { offset: 16, label: 'UTF-16LE AB' }, { offset: 32, label: '长文本' }]
</script>
