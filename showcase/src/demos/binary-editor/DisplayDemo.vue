<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>分别关闭工具条、状态栏、地图、解析侧栏，观察每个区域独立消失。</li>
      <li>工具条可见时，也可用内部侧栏按钮切换；外部受控值同步变化。</li>
      <li>编辑器 fill 填满下方 440px 父容器；窄屏侧栏移到底部，网格保留自己的滚动。</li>
    </ol>
    <div class="flex flex-wrap gap-3">
      <label class="flex items-center gap-2"><input v-model="toolbar" type="checkbox" />工具条</label>
      <label class="flex items-center gap-2"><input v-model="statusbar" type="checkbox" />状态栏</label>
      <label class="flex items-center gap-2"><input v-model="minimap" type="checkbox" />小地图</label>
      <label class="flex items-center gap-2"><input v-model="inspector" type="checkbox" />侧栏：{{ inspector ? '展开' : '收起' }}</label>
    </div>
    <div class="h-[440px] min-w-0">
      <GBinaryEditor v-model="bytes" v-model:show-inspector="inspector" fill :show-toolbar="toolbar" :show-status-bar="statusbar" :show-minimap="minimap" />
    </div>
    <p>使用场景：嵌入固定高度详情面板。工具条隐藏后键盘仍可编辑；证据查看必须另外设置 readonly。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('EMBEDDED-EDITOR'))
const toolbar = ref(true)
const statusbar = ref(true)
const minimap = ref(true)
const inspector = ref(true)
</script>
