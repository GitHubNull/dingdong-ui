<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="viewport-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-viewport-annotator"
      @ready="onReady"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">± 步进 / 百分比下拉</span>：固定 11 档 25%–400%，不会停在两档之间的任意倍率。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">Ctrl / Cmd + 滚轮</span>：围绕光标位置缩放，页面缩放被阻止；普通滚轮仍是工作区滚动。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">适应窗口 / 1:1</span>：contain 居中且不超 100%；1:1 恢复原始像素查看细节。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">回到中心</span>：任意缩放/滚动状态下把视口一键滚到截图正中央。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      切换视图与步进缩放时会围绕视口中心（或 Ctrl+滚轮时的光标）保持图像锚点，视野不跳变；右下角小地图的视口框同步反映当前位置。
      底图尺寸：<b data-testid="shot-viewport-size">{{ imageSize.width }} × {{ imageSize.height }} px</b>。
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
const imageSize = ref({ width: 0, height: 0 })
const annotatorRef = ref<AnnotatorExpose | null>(null)

function onReady(size: { width: number; height: number }) {
  imageSize.value = size
}

onMounted(() => {
  imageSource.value = createHttpSampleCanvas()
  // 预置两个示例框：放大后可验证缩放锚点与滚动不丢标注
  annotatorRef.value?.setShapes([
    { id: 'vp-rect-1', type: 'rect', x: 276, y: 352, w: 266, h: 28, color: '#ef4444', lineWidth: 3 },
    { id: 'vp-rect-2', type: 'rect', x: 822, y: 344, w: 470, h: 30, color: '#2563eb', lineWidth: 2 }
  ])
})
</script>
