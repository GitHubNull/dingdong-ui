<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="counter-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-counter-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">自动递增</span>：序号工具下单击放置，编号取现有最大值 + 1，从 1 开始，半径 14px。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">配色对</span>：8 组高对比底/字配色以带数字的圆形徽标预览，点击原子设置，只影响之后放置的序号。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">改编号</span>：「选择」工具下双击序号弹出输入框改数字（最小 1）；拖动徽标移动位置。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">删后递增</span>：删除部分序号后，新放置的序号仍按剩余最大值 + 1 继续编号。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置 1、2、3 三个序号（蓝/红/绿配色）。在选项栏换一组配色（如橙色）再点画布：新序号是 4 且为橙色，而已有的 1–3 颜色不变。
      双击预置序号把 2 改成 5，再放置一个新序号——它会取剩余最大值 + 1（即 6）。
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotShape } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  setShapes: (shapes: ScreenshotShape[]) => void
}

const imageSource = ref<HTMLCanvasElement | null>(null)
const annotatorRef = ref<AnnotatorExpose | null>(null)

onMounted(() => {
  imageSource.value = createHttpSampleCanvas()
  annotatorRef.value?.setShapes([
    { id: 'ct-1', type: 'counter', x: 262, y: 366, value: 1, radius: 14, color: '#ffffff', bgColor: '#2563eb' },
    { id: 'ct-2', type: 'counter', x: 840, y: 384, value: 2, radius: 14, color: '#ffffff', bgColor: '#dc2626' },
    { id: 'ct-3', type: 'counter', x: 270, y: 118, value: 3, radius: 14, color: '#ffffff', bgColor: '#16a34a' }
  ])
})
</script>
