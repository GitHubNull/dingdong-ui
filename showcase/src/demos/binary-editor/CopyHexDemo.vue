<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击「选择帧头」，再点编辑器复制 Hex 或在网格按 Ctrl+C。</li>
      <li>在下方文本框 Ctrl+V，预期得到 4D 5A 90 00。</li>
      <li>悬停左侧行偏移，点该行的复制图标，粘贴比较：应包含该行全部真实字节。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(0, 3)">选择帧头 0–3</button>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <label class="flex flex-col gap-1">粘贴复制结果（不修改编辑器数据）<textarea class="w-full rounded border border-gray-300 p-2 font-mono" rows="2" placeholder="在此按 Ctrl+V" /></label>
    <p>使用场景：将字节粘贴到报告或测试输入。剪贴板权限由浏览器控制；本节不会自动读取你的剪贴板。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new Uint8Array([0x4d, 0x5a, 0x90, 0, 1, 2, 3, 4]))
</script>
