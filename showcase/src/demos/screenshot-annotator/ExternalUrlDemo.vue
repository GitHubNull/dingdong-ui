<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-gray-500">URL 加载：</span>
      <button
        type="button"
        class="rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-700"
        data-testid="shot-url-load-external"
        @click="loadExternal"
      >
        加载外部 URL（picsum · 带 CORS 头）
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50"
        data-testid="shot-url-load-zero"
        @click="loadZeroSize"
      >
        注入零尺寸图（0×0 SVG）
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50"
        data-testid="shot-url-load-broken"
        @click="loadBroken"
      >
        注入 404 地址
      </button>
      <span class="text-gray-500">失败时保留旧底图，错误经 @error 派发</span>
    </div>

    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      class="h-[520px] w-full"
      data-testid="shot-url-annotator"
      @ready="onReady"
      @error="onError"
    />

    <div class="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600" data-testid="shot-url-status">
      <template v-if="lastEvent">{{ lastEvent }}</template>
      <template v-else>等待底图加载…</template>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      非 <code>data:</code> / <code>blob:</code> 的地址会以 <code>crossOrigin='anonymous'</code> 请求：远端必须返回 CORS 头，
      否则图片直接加载失败并派发 <code>@error</code>（消息 <code>Failed to load image</code>），画布不会被污染、导出不受影响。
      零尺寸图（0×0）在解码后抛出 <code>Image has zero size</code>，同样走 <code>@error</code>。
      外部 URL 与 dataURL 字符串、Blob/File、HTMLCanvasElement 四种来源共用同一条 <code>loadImage(source)</code> 管线，
      内部加载令牌保证后发起的加载不会被先发出的旧请求覆盖，失败时旧底图原样保留。
      若本页运行环境无外网，第一个按钮也会落到 <code>@error</code> 分支，正是要演示的容错行为。
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  loadImage: (source: string | Blob | HTMLCanvasElement) => Promise<void>
}

const EXTERNAL_URL = 'https://picsum.photos/seed/dingdong-shot/1280/760'
const ZERO_SIZE_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"/>')}`
const BROKEN_URL = '/dingdong-ui-missing-image-404.png'

const imageSource = ref<string | null>(null)
const lastEvent = ref('')
const annotatorRef = ref<AnnotatorExpose | null>(null)

function loadExternal() {
  lastEvent.value = `正在以 crossOrigin='anonymous' 加载外部 URL：${EXTERNAL_URL}`
  imageSource.value = EXTERNAL_URL
}

function loadZeroSize() {
  lastEvent.value = '正在注入 0×0 SVG dataURL（模拟零尺寸图）…'
  void annotatorRef.value?.loadImage(ZERO_SIZE_SVG)
}

function loadBroken() {
  lastEvent.value = `正在请求不存在的地址：${BROKEN_URL}`
  void annotatorRef.value?.loadImage(BROKEN_URL)
}

function onReady(size: { width: number; height: number }) {
  lastEvent.value = `@ready：底图加载完成（原始尺寸 ${size.width} × ${size.height} px）`
}

function onError(message: string) {
  lastEvent.value = `@error：${message}（旧底图保留，可继续标注或换图重试）`
}

onMounted(() => {
  imageSource.value = createHttpSampleCanvas().toDataURL('image/png')
  lastEvent.value = '已用本地 canvas 的 dataURL 作为初始底图；点击上方按钮体验外部 URL 与两条 @error 路径。'
})
</script>
