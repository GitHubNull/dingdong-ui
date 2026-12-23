<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+F，切到 Text，输入 Hello，不区分大小写命中三处。</li>
      <li>切换大小写按钮后只命中原样的 Hello；上一处/下一处循环定位。</li>
      <li>输入 missing 得到零结果；右侧清除按钮清空查询，关闭返回网格。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p>使用场景：在二进制中找英文标识。UTF-8 按编码字节查找，忽略大小写只折叠 ASCII A–Z，不支持正则。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('Hello | HELLO | hello | other'))
</script>
