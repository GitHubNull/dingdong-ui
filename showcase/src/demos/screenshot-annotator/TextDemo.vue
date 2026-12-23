<template>
  <div class="flex flex-col gap-3">
    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="text-demo.png"
      class="h-[560px] w-full"
      data-testid="shot-text-annotator"
    />

    <div class="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">放置</span>：文字工具下单击画布出现内联编辑器，输入回车或失焦即提交；纯空白不生成对象。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">排版</span>：字号（默认 18）、颜色、「B」加粗、左/中/右对齐；背景可选「无填充」或预设/自定义色。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">改文案</span>：双击已放置文字重新打开编辑器；任意工具下都可双击编辑。
      </div>
      <div class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">多行</span>：支持换行多行文本，行高 1.3 倍字号，背景块外扩 4px 包住全部行。
      </div>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      上图预置三条示例文字：左对齐红字（无填充）、居中加粗蓝字（蓝底）、右对齐绿字（黄底）。
      选中文字工具直接在图上单击写一条自己的批注；再双击预置文字改内容，或切「选择」工具拖动位置、拖控制点整体缩放字号。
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
      id: 'tx-left',
      type: 'text',
      x: 276,
      y: 330,
      text: '凭证字段，外发前必须打码',
      fontSize: 18,
      color: '#dc2626',
      bold: true,
      align: 'left',
      bgColor: ''
    },
    {
      id: 'tx-center',
      type: 'text',
      x: 1076,
      y: 120,
      text: '200 OK · 登录成功',
      fontSize: 20,
      color: '#1d4ed8',
      bold: true,
      align: 'center',
      bgColor: 'rgba(219, 234, 254, 0.9)'
    },
    {
      id: 'tx-right',
      type: 'text',
      x: 1330,
      y: 720,
      text: '内部地址，注意脱敏',
      fontSize: 16,
      color: '#15803d',
      bold: false,
      align: 'right',
      bgColor: 'rgba(254, 240, 138, 0.9)'
    }
  ])
})
</script>
