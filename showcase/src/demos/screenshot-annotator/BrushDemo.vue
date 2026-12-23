<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="brush-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-brush-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">画笔</span>：独立 <code>brushWidth</code> 1–40px（默认 3），与方框等的描边线宽互不覆盖；圆头圆角笔触，单击落一个点。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">荧光笔</span>：6 色荧光色板 + 自定义色，4–48px（默认 18）；45% 不透明度正片叠底，原文透出、重叠加深。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置了两组对照：红蓝画笔手绘圈（不透明白纸黑字压在文字上）与黄/粉荧光笔高亮行（文字清晰透出）。
      荧光笔是独立的 <code>highlighter</code> 标注对象：用「选择」工具点选后选项栏会出现荧光笔专属的颜色与粗细控件，可移动、缩放、删除，导出 PNG 与画布显示完全一致。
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
    {
      id: 'br-circle',
      type: 'brush',
      points: [
        { x: 300, y: 350 },
        { x: 330, y: 344 },
        { x: 360, y: 348 },
        { x: 380, y: 362 },
        { x: 360, y: 378 },
        { x: 320, y: 380 },
        { x: 296, y: 366 },
        { x: 300, y: 350 }
      ],
      color: '#ef4444',
      lineWidth: 3
    },
    {
      id: 'br-underline',
      type: 'brush',
      points: [
        { x: 856, y: 376 },
        { x: 920, y: 378 },
        { x: 1000, y: 376 },
        { x: 1090, y: 378 },
        { x: 1180, y: 376 },
        { x: 1270, y: 378 },
        { x: 1310, y: 376 }
      ],
      color: '#2563eb',
      lineWidth: 3
    },
    {
      id: 'hl-pwd',
      type: 'highlighter',
      points: [
        { x: 284, y: 368 },
        { x: 340, y: 368 },
        { x: 400, y: 368 },
        { x: 460, y: 368 },
        { x: 520, y: 368 },
        { x: 540, y: 368 }
      ],
      color: '#fde047',
      lineWidth: 20
    },
    {
      id: 'hl-token',
      type: 'highlighter',
      points: [
        { x: 856, y: 380 },
        { x: 940, y: 380 },
        { x: 1030, y: 380 },
        { x: 1120, y: 380 },
        { x: 1210, y: 380 },
        { x: 1300, y: 380 }
      ],
      color: '#f9a8d4',
      lineWidth: 20
    }
  ])
})
</script>
