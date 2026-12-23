<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>保持 LE，点 Float32，看对应行的值为 3.5，不是字节的十进制拼接。</li>
      <li>点 Float64，对应行是 2.5；点时间，Unix Time32 为 2025-01-01 00:00:00 UTC。</li>
      <li>点无效时间，Unix Time32 显示 —；切 BE 会改变解析结果。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button v-for="item in fields" :key="item.offset" type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(item.offset)">{{ item.label }} · {{ item.offset }}</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-minimap="false" class="h-[460px]" />
    <p>使用场景：验证数值字段及秒级时间戳。浮点显示有限有效位，NaN/Infinity 按 IEEE 754 解读；时间显示 UTC，不是本地时区或毫秒时间戳。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const sample = new Uint8Array(24)
const view = new DataView(sample.buffer)
view.setFloat32(0, 3.5, true)
view.setFloat64(8, 2.5, true)
view.setUint32(16, 1735689600, true)
view.setUint32(20, 0xffffffff, true)
const bytes = ref(sample)
const fields = [{ offset: 0, label: 'Float32' }, { offset: 8, label: 'Float64' }, { offset: 16, label: '时间' }, { offset: 20, label: '无效时间' }]
</script>
