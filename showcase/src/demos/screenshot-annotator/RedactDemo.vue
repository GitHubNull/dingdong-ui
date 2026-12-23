<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="redact-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-redact-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-3">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">打码</span>：框选后按 <code>blockSize</code> 缩小采样再放大回贴，默认 12px；滑块与数值输入 2–80px 实时调整。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">涂黑</span>：纯色黑矩形彻底遮盖，无参数；适合「这段内容不可见」的强遮蔽场景。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">再编辑</span>：「选择」工具选中马赛克后可在选项栏改块大小、移动位置；涂黑块可移动缩放，全部可撤销。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置：密码字段用马赛克（blockSize 8）保留色块质感，AccessKey 字段用涂黑彻底遮盖。
      选中预置的马赛克，把选项栏的块大小从 8 拖到 30 再拖到 4，可直观看到采样颗粒变化——同一区域块越小越接近原图。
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
    { id: 'rd-mosaic-pwd', type: 'mosaic', x: 380, y: 378, w: 164, h: 22, blockSize: 8 },
    { id: 'rd-blackout-ak', type: 'blackout', x: 380, y: 404, w: 200, h: 22 }
  ])
})
</script>
