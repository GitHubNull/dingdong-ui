<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>只读时尝试键入、双击：字节不变，状态栏为 RO，写操作按钮隐藏。</li>
      <li>仍可选择、复制、Ctrl+F 查找 VIEW、Ctrl+G 跳转和添加书签。</li>
      <li>取消只读后在 ASCII 区修改，状态变为 OVR；重新只读不会撤销已发生的修改。</li>
    </ol>
    <label class="flex items-center gap-2"><input v-model="readonly" type="checkbox" />只读保护原始字节</label>
    <GBinaryEditor v-model="bytes" :readonly="readonly" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>当前数据：{{ text }}。使用场景：查看证据副本；书签是元数据，可在只读时管理，不代表字节被修改。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const readonly = ref(true)
const bytes = ref(new TextEncoder().encode('READONLY-VIEW-TEST'))
const text = computed(() => new TextDecoder().decode(bytes.value))
</script>
