<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-medium text-gray-500">image 来源：</span>
        <button
          type="button"
          class="rounded-md border px-2.5 py-1.5"
          :class="kind === 'http' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
          data-testid="shot-src-kind-http"
          @click="switchKind('http')"
        >
          HTMLCanvasElement（本页绘制）
        </button>
        <button
          type="button"
          class="rounded-md border px-2.5 py-1.5"
          :class="kind === 'dashboard' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
          data-testid="shot-src-kind-dashboard"
          @click="switchKind('dashboard')"
        >
          Blob（canvas 转 blob）
        </button>
        <button
          type="button"
          class="rounded-md border px-2.5 py-1.5"
          :class="kind === 'dataurl' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
          data-testid="shot-src-kind-dataurl"
          @click="switchKind('dataurl')"
        >
          dataURL 字符串
        </button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-src-reload" @click="reloadImage">
          loadImage 重置
        </button>
      </div>
      <span class="text-gray-500">也可点工具条「打开图片」按钮或把本地图片文件直接拖进画布</span>
    </div>

    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      class="h-[560px] w-full"
      data-testid="shot-src-annotator"
      @ready="onReady"
      @error="onError"
    />

    <div class="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600" data-testid="shot-src-status">
      <template v-if="lastEvent">{{ lastEvent }}</template>
      <template v-else>等待底图加载…</template>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      三种来源都只是给 <code>image</code> prop 传不同类型的值；组件会把底图拷贝进内部画布，宿主对原 canvas 的后续修改不会影响标注器。
      换图时标注历史、参考线、视图缩放全部重置，就绪后派发 <code>@ready</code> 事件并携带底图原始宽高。
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import { createDashboardSampleCanvas, createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  loadImage: (source: string | Blob | HTMLCanvasElement) => Promise<void>
}

type SourceKind = 'http' | 'dashboard' | 'dataurl'

const kind = ref<SourceKind>('http')
const imageSource = ref<string | Blob | HTMLCanvasElement | null>(null)
const lastEvent = ref('')
const annotatorRef = ref<AnnotatorExpose | null>(null)

async function makeSource(k: SourceKind): Promise<string | Blob | HTMLCanvasElement> {
  if (k === 'dataurl') return createHttpSampleCanvas().toDataURL('image/png')
  const canvas = k === 'http' ? createHttpSampleCanvas() : createDashboardSampleCanvas()
  if (k === 'dashboard') {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'))
    if (blob) return blob
  }
  return canvas
}

const KIND_LABEL: Record<SourceKind, string> = {
  http: 'HTMLCanvasElement',
  dashboard: 'Blob',
  dataurl: 'dataURL 字符串'
}

async function switchKind(next: SourceKind) {
  kind.value = next
  lastEvent.value = `正在以 ${KIND_LABEL[next]} 来源加载…`
  imageSource.value = await makeSource(next)
}

async function reloadImage() {
  lastEvent.value = '正在通过 expose 的 loadImage() 重新加载同一张底图…'
  await annotatorRef.value?.loadImage(await makeSource(kind.value))
}

function onReady(size: { width: number; height: number }) {
  lastEvent.value = `@ready：底图加载完成（来源 ${KIND_LABEL[kind.value]}，原始尺寸 ${size.width} × ${size.height} px，历史与视图已重置）`
}

function onError(message: string) {
  lastEvent.value = `@error：${message}`
}

onMounted(() => {
  void switchKind('http')
})
</script>
