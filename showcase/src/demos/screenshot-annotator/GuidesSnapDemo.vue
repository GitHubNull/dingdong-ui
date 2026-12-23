<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="guides-snap-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-guides-snap-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">拖出参考线</span>：左侧竖标尺向右拖出竖线（定 x），顶部横标尺向下拖出横线（定 y）；画布外松手取消。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">管理参考线</span>：选择工具下拖动（有 X/Y 位置提示）；拖回标尺或出界变红虚线、松手删除；双击直接删；拖动中 Esc 取消。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">吸附</span>：绘制/移动/缩放时对齐画布四边与中线、其他对象边缘与中线、参考线；粉色对齐线 + 中文标签，阈值 6 屏幕像素按缩放换算。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">开关</span>：工具条吸附开关默认开（aria-pressed）；按住 <code>Alt</code> 拖动可临时禁用单次吸附。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置了三个对齐参照对象。试试：从顶部标尺拖一条横向参考线到密码行上沿，再画一个方框——边缘靠近参考线 6px 内会被吸上去并显示「对齐参考线」粉色标签；
      移动已有对象时也会与其他对象的边缘/中线互吸（「左对齐」「垂直居中」等标签）。标尺刻度随缩放自动切换疏密，蓝色标记跟随指针。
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
    { id: 'gs-rect-1', type: 'rect', x: 236, y: 104, w: 556, h: 120, color: '#2563eb', lineWidth: 2 },
    { id: 'gs-rect-2', type: 'rect', x: 808, y: 104, w: 536, h: 80, color: '#16a34a', lineWidth: 2 },
    { id: 'gs-counter', type: 'counter', x: 1076, y: 392, value: 1, radius: 14, color: '#ffffff', bgColor: '#7c3aed' }
  ])
})
</script>
