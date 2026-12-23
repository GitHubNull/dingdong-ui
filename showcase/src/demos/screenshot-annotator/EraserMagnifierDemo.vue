<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="eraser-magnifier-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-eraser-magnifier-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">橡皮擦</span>：点击或拖过任意对象（按各类型命中容差）即整条移除，不做部分擦除；一次按下到抬起之间擦除的所有对象合并为一步撤销，可 Ctrl+Z 整体恢复。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">局部放大镜</span>：框选源区域后按 1.5 / 2 / 3 / 4 倍率（默认 2）从底图取样放大并绘制边框，颜色与线宽可调；导出 PNG 保留放大效果。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置一条红笔误画圈、一个序号和一个 2x 放大镜（放大响应面板的 <code>expiresIn</code> 字段）。
      试试橡皮擦：从误画圈上拖过，圈与序号都被整条移除、只产生一步历史；再 Ctrl+Z 一次全部恢复。
      选中放大镜拖控制点：可见框按倍率回推出源区域，源区域不变、放大结果显示尺寸变化。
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
      id: 'em-oops',
      type: 'brush',
      points: [
        { x: 480, y: 300 },
        { x: 540, y: 290 },
        { x: 600, y: 300 },
        { x: 620, y: 330 },
        { x: 560, y: 350 },
        { x: 500, y: 340 },
        { x: 480, y: 300 }
      ],
      color: '#ef4444',
      lineWidth: 3
    },
    { id: 'em-counter', type: 'counter', x: 700, y: 500, value: 1, radius: 14, color: '#ffffff', bgColor: '#2563eb' },
    { id: 'em-magnifier', type: 'magnifier', x: 856, y: 408, w: 120, h: 24, zoom: 2, color: '#2563eb', lineWidth: 3 }
  ])
})
</script>
