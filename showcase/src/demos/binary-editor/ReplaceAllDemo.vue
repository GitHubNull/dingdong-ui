<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+H，Text 搜索 PING，替换输入 PONG，确认有三处匹配。</li>
      <li>点全部替换，三处变成 PONG，长度仍是 21 B。</li>
      <li>一次 Ctrl+Z 恢复三个 PING；Ctrl+Y 重做整批。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[340px]" />
    <p>当前文本：{{ text }}。使用场景：批量改相同标记。建议等长且不重叠；本例替换结果不会再参与本次匹配。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('PING / PING / PING!!!'))
const text = computed(() => new TextDecoder().decode(bytes.value))
</script>
