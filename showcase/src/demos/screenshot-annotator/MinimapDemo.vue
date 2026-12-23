<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="minimap-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-minimap-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-3">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">缩略全景</span>：右下角小地图同步底图与全部标注（马赛克简化为灰色块），按 devicePixelRatio 高清重绘。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">点击 / 拖动跳转</span>：点小地图任意位置，主视口即以该点为中心跳转；按住拖动可连续巡航。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">视口框 + 折叠</span>：蓝色视口框实时跟随缩放滚动；右上角按钮可折叠/展开小地图。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置了 5 个标注。先点工具条「1:1」放大到原始像素：视口框缩小到 1/4 左右，拖动主视口滚动条可以看到小地图里的蓝框同步移动；
      然后直接在小地图上点击响应面板区域，主视口立即跳转过去。全部标注（含荧光笔）都会以缩小形态画进小地图。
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
    { id: 'mm-rect-req', type: 'rect', x: 236, y: 104, w: 556, h: 500, color: '#2563eb', lineWidth: 2 },
    { id: 'mm-rect-res', type: 'rect', x: 808, y: 104, w: 536, h: 440, color: '#16a34a', lineWidth: 2 },
    { id: 'mm-hl', type: 'highlighter', points: [{ x: 284, y: 368 }, { x: 540, y: 368 }], color: '#fde047', lineWidth: 20 },
    { id: 'mm-mosaic', type: 'mosaic', x: 380, y: 378, w: 164, h: 22, blockSize: 8 },
    { id: 'mm-text', type: 'text', x: 640, y: 700, text: '小地图里也能看到我们', fontSize: 18, color: '#1d4ed8', bold: true, align: 'left', bgColor: '' }
  ])
})
</script>
