<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="arrows-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-arrows-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">方向</span>：无向 / 单向（默认）/ 双向三态分段按钮；双向时起点端头可独立三选一。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">端头</span>：三角（默认）/ 圆 / 方；单向只显示终点端头组，无向隐藏端头组。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">线型</span>：直线 / 曲线（贝塞尔自动弯向）/ 折线；三种线型共用一个拖拽手势。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">折线</span>：一次拖完自动生成正交两折，横拖 横-竖-横、竖拖 竖-横-竖，拐角圆角过渡。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置三条示例：绿色单向曲线箭头（三角端头）、橙色双向直线箭头（起点圆 + 终点三角，注意起点端头是独立选项）、紫色双向正交折线。
      选中任意一条后，选项栏会切换为箭头属性，改方向/端头/线型实时生效——把直线切成折线会自动重排拐点。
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
      id: 'ar-curve',
      type: 'arrow',
      points: [{ x: 1180, y: 60 }, { x: 1040, y: 84 }],
      direction: 'single',
      head: 'triangle',
      lineStyle: 'curve',
      color: '#16a34a',
      lineWidth: 3
    },
    {
      id: 'ar-both-straight',
      type: 'arrow',
      points: [{ x: 250, y: 130 }, { x: 560, y: 130 }],
      direction: 'both',
      head: 'triangle',
      startHead: 'circle',
      lineStyle: 'straight',
      color: '#d97706',
      lineWidth: 3
    },
    {
      id: 'ar-polyline',
      type: 'arrow',
      points: [{ x: 900, y: 120 }, { x: 1015, y: 120 }, { x: 1015, y: 210 }, { x: 1140, y: 210 }],
      direction: 'both',
      head: 'square',
      lineStyle: 'polyline',
      color: '#7c3aed',
      lineWidth: 3
    }
  ])
})
</script>
