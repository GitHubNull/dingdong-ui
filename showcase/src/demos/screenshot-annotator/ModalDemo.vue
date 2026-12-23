<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600">
      <div class="flex flex-col gap-1">
        <span class="text-sm font-semibold text-gray-800">弹窗模式（默认 xlarge 窗口 + 最大化/还原 + 拖动 + 缩放）</span>
        <span>弹窗内标注面板以 fill 模式填满正文工作区；点页头右上角最大化按钮可占满整个窗口，最大化状态在关闭重开后保留。</span>
      </div>
      <button
        type="button"
        class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        data-testid="open-shot-modal-demo"
        @click="open = true"
      >
        打开标注弹窗
      </button>
    </div>

    <GModal
      v-model="open"
      size="xlarge"
      title="图片标注（弹窗模式）"
      :maximizable="true"
      :persist-maximize="true"
      draggable
      resizable
      compact-header
      body-class="g-modal__body--flush"
      data-testid="shot-modal-demo-dialog"
    >
      <GScreenshotAnnotator
        v-if="open && imageSource"
        :image="imageSource"
        filename="modal-annotated.png"
        fill
        class="h-full w-full"
        data-testid="shot-modal-demo-annotator"
      />
    </GModal>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GModal } from '../../../../src/components/ui/feedback'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

const open = ref(false)
const imageSource = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  imageSource.value = createHttpSampleCanvas()
})
</script>
