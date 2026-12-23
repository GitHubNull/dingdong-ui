<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="shapes-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-shapes-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-3">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">操作</span>：选中「方框」或「圆框」工具，在画布上按住左键拖出区域，松开即完成；默认红色、2px。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">选项栏</span>：8 色方角色板 + 自定义取色；线宽滑块 1–20px，右侧 px 输入框可键入任意值并自动夹紧。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">再编辑</span>：「选择」工具点选后出现蓝色虚线选中环与控制点，可移动、拖 8 点缩放、改色改线宽。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图已预置一个方框（红）与一个圆框（蓝）：切到「选择」工具点选即可看到选中蓝环；试试拖角控制点缩放，或在选项栏换色——修改只作用于选中对象。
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
    { id: 'sh-rect-pwd', type: 'rect', x: 276, y: 352, w: 266, h: 28, color: '#ef4444', lineWidth: 3 },
    {
      id: 'sh-ellipse-token',
      type: 'ellipse',
      x: 856,
      y: 368,
      w: 452,
      h: 32,
      color: '#2563eb',
      lineWidth: 2
    }
  ])
})
</script>
