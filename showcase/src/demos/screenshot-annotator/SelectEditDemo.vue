<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="select-edit-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-select-edit-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-3">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">点选与移动</span>：「选择」工具单击任意对象（含荧光笔）选中并显示蓝色虚线框；按住拖动移动，点空白处取消选中。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">8 控制点缩放</span>：框类拖 8 点缩放；放大镜按可见倍率框回推源区域；画笔/荧光笔等比缩放采样点；文字按主变轴缩放字号（保持左上锚点）。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">箭头端点手柄</span>：箭头/折线选中后显示起终点手柄，拖动改路径；折线按新端点自动重算正交两折。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">选项栏实时改属性</span>：选中时选项栏切换为该对象类型属性，修改只作用该对象、不污染新绘制默认样式；600ms 内连续调整合并为单步撤销。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">键盘</span>：<code>Delete</code>/<code>Backspace</code> 删除选中；双击文字改文案、双击序号改编号。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">不进导出</span>：蓝色选中框与白色控制点只画在显示画布上，另存/复制的 PNG 中不会出现。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置了 7 种混合对象：方框、圆框、曲线箭头、荧光笔、马赛克、文字与序号。逐一点选体验：每种类型的控制点数量与选项栏属性都不同；
      例如选中荧光笔后选项栏出现的是荧光色板与 4–48px 粗细，选中箭头则出现方向/端头/线型分段按钮。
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
    { id: 'se-rect', type: 'rect', x: 276, y: 352, w: 266, h: 28, color: '#ef4444', lineWidth: 3 },
    { id: 'se-ellipse', type: 'ellipse', x: 856, y: 368, w: 452, h: 32, color: '#2563eb', lineWidth: 2 },
    {
      id: 'se-arrow',
      type: 'arrow',
      points: [{ x: 1180, y: 60 }, { x: 1040, y: 84 }],
      direction: 'single',
      head: 'triangle',
      lineStyle: 'curve',
      color: '#16a34a',
      lineWidth: 3
    },
    {
      id: 'se-hl',
      type: 'highlighter',
      points: [
        { x: 284, y: 368 },
        { x: 400, y: 368 },
        { x: 520, y: 368 },
        { x: 540, y: 368 }
      ],
      color: '#fde047',
      lineWidth: 20
    },
    { id: 'se-mosaic', type: 'mosaic', x: 380, y: 378, w: 164, h: 22, blockSize: 8 },
    {
      id: 'se-text',
      type: 'text',
      x: 640,
      y: 620,
      text: '双击我改文案，或拖动控制点缩放字号',
      fontSize: 18,
      color: '#1d4ed8',
      bold: true,
      align: 'left',
      bgColor: 'rgba(219, 234, 254, 0.9)'
    },
    { id: 'se-counter', type: 'counter', x: 262, y: 366, value: 1, radius: 14, color: '#ffffff', bgColor: '#2563eb' }
  ])
})
</script>
