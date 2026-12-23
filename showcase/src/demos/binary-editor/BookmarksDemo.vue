<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>打开侧栏「书签」，点已有帧头或载荷项，观察对应区间被选中。</li>
      <li>点击「选择载荷」，输入新名称并添加，记录 offset=8、length=8。</li>
      <li>点行内删除移除书签；Ctrl+B 以当前光标偏移增删，不修改字节。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(8, 15)">选择载荷 8–15</button>
    <GBinaryEditor ref="editor" v-model="bytes" v-model:bookmarks="bookmarks" readonly :show-minimap="false" class="h-[440px]" />
    <ul class="list-disc pl-5"><li v-for="item in bookmarks" :key="item.id">宿主记录：{{ item.label }} / offset={{ item.offset }} / length={{ item.length }}</li></ul>
    <p>使用场景：反复查看字段。受控列表可由宿主持久化；更换文档时宿主应同步更换书签。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryBookmark } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new TextEncoder().encode('HEADER!!PAYLOAD!TRAILER!'))
const bookmarks = ref<BinaryBookmark[]>([
  { id: 'header', offset: 0, label: '帧头', length: 8 },
  { id: 'payload', offset: 8, label: '载荷', length: 8 }
])
</script>
