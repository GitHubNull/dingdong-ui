<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-medium text-gray-500">示例底图：</span>
        <button
          type="button"
          class="rounded-md border px-2.5 py-1.5"
          :class="kind === 'http' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
          data-testid="shot-basic-kind-http"
          @click="switchKind('http')"
        >
          HTTP 登录报文（含敏感凭证）
        </button>
        <button
          type="button"
          class="rounded-md border px-2.5 py-1.5"
          :class="kind === 'dashboard' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
          data-testid="shot-basic-kind-dashboard"
          @click="switchKind('dashboard')"
        >
          安全态势数据看板
        </button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" @click="reloadImage">
          重置底图并清空标注
        </button>
      </div>
      <span class="text-gray-500">也可点击工具条「打开图片」按钮或直接把本地图片文件拖进画布替换底图</span>
    </div>

    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      :pixel-ratio="1"
      filename="workbench-annotated.png"
      fill
      class="h-[620px] w-full"
      data-testid="shot-basic-annotator"
      @ready="onReady"
      @save="onSave"
      @copy="onCopy"
      @error="onError"
    />

    <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600">
      <span data-testid="shot-basic-status">
        底图尺寸：{{ imageSize.width }} × {{ imageSize.height }} px
        <template v-if="lastEvent"> ｜ {{ lastEvent }}</template>
      </span>
      <span>提示：用「选择」工具单击任意已放置对象（含荧光笔）可拖动移动、拖控制点缩放/改路径、在选项栏实时改属性、Delete 删除，双击文字/序号可改内容；荧光笔半透明正片叠底透出原文、重叠加深；左侧竖向标尺向右拖出竖向参考线、顶部横向标尺向下拖出横向参考线（拖回标尺或双击删除），绘制与拖拽时自动吸附对齐并显示对齐线/标签（Alt 临时禁用、工具条可开关）；右下角小地图可点击跳转，Ctrl+滚轮缩放。</span>
    </div>

    <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 sm:grid-cols-3 lg:grid-cols-4">
      <div v-for="tip in TOOL_TIPS" :key="tip.name" class="rounded-md border border-gray-200 px-2.5 py-1.5">
        <span class="font-semibold text-gray-800">{{ tip.name }}</span>：{{ tip.desc }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotSavePayload } from '../../../../src/components/ui/display'
import { createDashboardSampleCanvas, createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  loadImage: (source: HTMLCanvasElement) => Promise<void>
}

const TOOL_TIPS = [
  { name: '选择/编辑', desc: '点选任意对象显示选中框：拖动移动、拖控制点缩放/改端点、选项栏改属性、Delete 删除，双击文字/序号改内容' },
  { name: '方形框 / 圆形框', desc: '拖拽绘制描边区域，支持颜色与线宽' },
  { name: '箭头/直线', desc: '无向/单向/双向、三角/圆/方端头（双向时起点端头可独立选择不同形状）、直线/曲线/折线' },
  { name: '自由画笔', desc: '手绘圈注或下划线' },
  { name: '荧光笔', desc: '6 色荧光色板 + 自定义颜色、粗细 4–48px；半透明正片叠底让原文透出、重叠加深，可选中编辑' },
  { name: '打码 / 涂黑', desc: '马赛克块大小可调，或纯色遮盖敏感信息' },
  { name: '文字标注', desc: '字号、粗体、对齐与背景色（可设无填充）' },
  { name: '序号标记', desc: '从 1 自动递增编号，快速标注操作步骤' },
  { name: '橡皮擦 / 放大镜', desc: '擦除局部笔画或删除图形；放大指定区域细节' },
  { name: '标尺 / 参考线 / 吸附', desc: '左侧竖向标尺向右拖出竖向参考线、顶部横向标尺向下拖出横向参考线（拖回标尺或双击删除）；绘制/拖拽自动吸附边缘与中线并显示对齐线与标签，Alt 临时禁用或工具条开关' },
  { name: '缩放 / 小地图 / 水印密度', desc: 'Ctrl+滚轮或 ± 步进缩放，适应窗口 / 1:1 / 回到中心；右下角悬浮小地图可点击拖拽跳转；水印面板密度滑块联动横纵间距' }
]

const kind = ref<'http' | 'dashboard'>('http')
const imageSource = ref<HTMLCanvasElement | null>(null)
const imageSize = ref({ width: 0, height: 0 })
const lastEvent = ref('')
const annotatorRef = ref<AnnotatorExpose | null>(null)

function makeCanvas(k: 'http' | 'dashboard') {
  return k === 'http' ? createHttpSampleCanvas() : createDashboardSampleCanvas()
}

function switchKind(next: 'http' | 'dashboard') {
  kind.value = next
  lastEvent.value = ''
  imageSource.value = makeCanvas(next)
}

function reloadImage() {
  lastEvent.value = ''
  const canvas = makeCanvas(kind.value)
  if (annotatorRef.value) void annotatorRef.value.loadImage(canvas)
}

onMounted(() => {
  imageSource.value = makeCanvas('http')
})

function onReady(size: { width: number; height: number }) {
  imageSize.value = size
}

function onSave(payload: ScreenshotSavePayload) {
  lastEvent.value = `已触发 save 事件：${payload.filename}（${payload.blob ? (payload.blob.size / 1024).toFixed(1) : '0'} KB）`
}

function onCopy(success: boolean) {
  lastEvent.value = success ? '已复制合成后的 PNG 到剪贴板' : '剪贴板复制失败（浏览器需 HTTPS/localhost 且授予剪贴板权限）'
}

function onError(message: string) {
  lastEvent.value = `错误：${message}`
}
</script>
