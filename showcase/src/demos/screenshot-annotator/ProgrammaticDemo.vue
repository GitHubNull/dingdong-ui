<template>
  <div class="flex flex-col gap-6">
    <section class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <button type="button" class="rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-700" data-testid="shot-prog-inject" @click="injectSampleShapes">
          setShapes 注入示例标注组合
        </button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-prog-append-counter" @click="appendCounter">
          追加序号标记
        </button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-prog-get" @click="readShapes">
          getShapes 读取当前标注
        </button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" @click="callUndo">撤销 undo</button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" @click="callRedo">重做 redo</button>
        <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-prog-clear" @click="clearAll">
          clearShapes 清空
        </button>
        <span class="mx-1 h-4 w-px bg-gray-200"></span>
        <button type="button" class="rounded-md border border-green-300 bg-green-50 px-2.5 py-1.5 text-green-700 hover:bg-green-100" @click="saveViaRef">saveAs 另存 PNG</button>
        <button type="button" class="rounded-md border border-green-300 bg-green-50 px-2.5 py-1.5 text-green-700 hover:bg-green-100" @click="copyViaRef">copyToClipboard 复制</button>
      </div>

      <GScreenshotAnnotator
        ref="mainRef"
        :image="baseCanvas"
        filename="programmatic-shapes.png"
        class="h-[560px] w-full"
        @copy="(ok) => flash(ok ? 'copyToClipboard 返回 true：已复制到剪贴板' : 'copyToClipboard 返回 false：浏览器剪贴板权限受限')"
        @save="(p) => flash(`saveAs 完成：${p.filename}`)"
      />

      <div class="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
          <p class="mb-1 font-semibold text-gray-800">受控与编程接口说明</p>
          <ul class="list-disc space-y-1 pl-4">
            <li><code>setShapes(shapes)</code> 会推入历史栈（因此可正常撤销/重做），<code>getShapes()</code> 返回深拷贝后的当前矢量标注数组。</li>
            <li>图形坐标基于<b>原始底图像素坐标系</b>（本图 1360 × 800），不受画布缩放（适应窗口 / 100% / 自定义倍率）影响。</li>
            <li>「折线箭头」与直线箭头一样按住左键拖到终点松开即完成，自动生成正交两折圆角折线（横拖先横-竖-横、竖拖先竖-横-竖，拐点居中，圆角过渡并沿用所选颜色/线宽/端头）。</li>
            <li>「选择」工具可点选任意已放置对象（矩形/椭圆/箭头/折线/画笔/马赛克/涂黑/文字/序号/放大镜）：拖动移动、控制点缩放、箭头/折线拖端点改路径、选项栏实时改属性（仅改选中对象）、Delete/Backspace 删除、双击文字/序号改内容；保存前任意时刻都可重新选中编辑。</li>
            <li>荧光笔为独立 <code>highlighter</code> 对象（<code>points / color / lineWidth</code>），默认 6 色荧光色板 + 粗细 4–48px，半透明 <code>multiply</code> 正片叠底透出原文、重叠加深，显示与导出一致。</li>
            <li>标尺、参考线、吸附对齐线与标签、小地图、选中框与控制点都只是编辑态界面（DOM/显示画布叠加），不会画进导出 PNG。</li>
            <li>导出 PNG 时会将底图 + 矢量标注 + 平铺水印按 <code>pixelRatio</code> 合成为一张高清位图。</li>
          </ul>
          <p v-if="statusText" class="mt-2 rounded bg-white px-2 py-1 font-medium text-blue-700" data-testid="shot-prog-status">{{ statusText }}</p>
        </div>
        <pre class="m-0 max-h-36 overflow-auto rounded-lg border border-gray-200 bg-gray-900 p-3 font-mono text-[11px] text-emerald-300" data-testid="shot-prog-json">{{ shapesJson }}</pre>
      </div>
    </section>

    <section class="flex flex-col gap-2 border-t border-gray-200 pt-4">
      <h4 class="m-0 text-sm font-semibold text-gray-800">无内置工具条嵌入（<code>:toolbar="false"</code>）与自定义宿主工具栏</h4>
      <p class="m-0 text-xs text-gray-600">
        当宿主只需要精简的嵌入标注或希望完全自定义页头时，可关闭 <code>toolbar</code>，通过 ref 控制撤销/重做、折线收尾、清空、导出与外部 <code>v-model:watermark</code>（下方示例还演示了直接注入预设图形模板）：
      </p>
      <div class="overflow-hidden rounded-lg border border-gray-200">
        <div class="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 text-xs">
          <span class="font-semibold text-gray-700">自定义工具栏：</span>
          <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="addCustomStamp">插入预设批注</button>
          <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="customRef?.undo()">撤销</button>
          <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="customRef?.redo()">重做</button>
          <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="customRef?.clearShapes()">清空</button>
          <label class="ml-2 inline-flex items-center gap-1 text-gray-700">
            <input v-model="customWm.enabled" type="checkbox" class="accent-blue-600" /> 外部水印
          </label>
          <input v-model="customWm.text" class="w-40 rounded border border-gray-300 px-2 py-1" placeholder="水印文字" />
          <button type="button" class="ml-auto rounded bg-blue-600 px-2.5 py-1 text-white hover:bg-blue-700" @click="customRef?.saveAs('custom-host.png')">导出 PNG</button>
        </div>
        <GScreenshotAnnotator
          ref="customRef"
          v-model:watermark="customWm"
          :image="customCanvas"
          :toolbar="false"
          class="h-[420px] w-full"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotShape, ScreenshotWatermark } from '../../../../src/components/ui/display'
import { createDashboardSampleCanvas, createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  getShapes: () => ScreenshotShape[]
  setShapes: (shapes: ScreenshotShape[]) => void
  clearShapes: () => void
  undo: () => void
  redo: () => void
  saveAs: (filename?: string) => Promise<void>
  copyToClipboard: () => Promise<boolean>
}

const baseCanvas = ref<HTMLCanvasElement | null>(null)
const customCanvas = ref<HTMLCanvasElement | null>(null)
const mainRef = ref<AnnotatorExpose | null>(null)
const customRef = ref<AnnotatorExpose | null>(null)
const shapesJson = ref('[]（尚未读取，点击「getShapes 读取当前标注」或注入示例组合）')
const statusText = ref('')

const customWm = ref<ScreenshotWatermark>({
  enabled: false,
  text: '内部评审专用',
  color: '#64748b',
  fontSize: 22,
  opacity: 0.16,
  angle: -30
})

function flash(msg: string) {
  statusText.value = msg
  refreshJson()
}

function refreshJson() {
  if (mainRef.value) shapesJson.value = JSON.stringify(mainRef.value.getShapes(), null, 2)
}

function buildSampleShapes(): ScreenshotShape[] {
  return [
    { id: 'demo-rect-pwd', type: 'rect', x: 276, y: 352, w: 266, h: 28, color: '#ef4444', lineWidth: 3 },
    { id: 'demo-mosaic-ak', type: 'mosaic', x: 380, y: 380, w: 164, h: 24, blockSize: 8 },
    {
      id: 'demo-arrow-ok',
      type: 'arrow',
      points: [{ x: 1160, y: 56 }, { x: 1038, y: 84 }],
      direction: 'single',
      head: 'triangle',
      lineStyle: 'curve',
      color: '#16a34a',
      lineWidth: 3
    },
    {
      id: 'demo-text-tip',
      type: 'text',
      x: 856,
      y: 446,
      text: '敏感 Token，外发前请先打码',
      fontSize: 18,
      color: '#dc2626',
      bold: true,
      align: 'left',
      bgColor: 'rgba(254, 202, 202, 0.55)'
    },
    { id: 'demo-counter-1', type: 'counter', x: 264, y: 366, value: 1, radius: 13, color: '#ffffff', bgColor: '#2563eb' },
    { id: 'demo-counter-2', type: 'counter', x: 840, y: 392, value: 2, radius: 13, color: '#ffffff', bgColor: '#2563eb' },
    { id: 'demo-magnifier', type: 'magnifier', x: 944, y: 62, w: 100, h: 44, zoom: 2, color: '#2563eb', lineWidth: 3 }
  ]
}

function injectSampleShapes() {
  mainRef.value?.setShapes(buildSampleShapes())
  flash('已通过 setShapes 注入 7 个标注图形（矩形、马赛克、曲线箭头、带底色文字、序号、放大镜），可按 Ctrl+Z 撤销。')
}

function appendCounter() {
  if (!mainRef.value) return
  const list = mainRef.value.getShapes()
  const counters = list.filter(s => s.type === 'counter')
  const nextValue = counters.reduce((max, s) => (s.type === 'counter' ? Math.max(max, s.value) : max), 0) + 1
  list.push({
    id: `counter-${Date.now()}`,
    type: 'counter',
    x: 90 + (nextValue % 6) * 64,
    y: 560,
    value: nextValue,
    radius: 15,
    color: '#ffffff',
    bgColor: '#7c3aed'
  })
  mainRef.value.setShapes(list)
  flash(`已追加第 ${nextValue} 号标记。`)
}

function readShapes() {
  refreshJson()
  flash(`当前共有 ${mainRef.value?.getShapes().length ?? 0} 个标注图形，完整 JSON 见右侧预览。`)
}

function callUndo() {
  mainRef.value?.undo()
  flash('已执行 undo()。')
}

function callRedo() {
  mainRef.value?.redo()
  flash('已执行 redo()。')
}

function clearAll() {
  mainRef.value?.clearShapes()
  flash('已执行 clearShapes() 清空全部标注（可撤销恢复）。')
}

async function saveViaRef() {
  await mainRef.value?.saveAs('my-annotated-report')
  flash('saveAs 已导出为 my-annotated-report.png（自动补全 .png 后缀）。')
}

async function copyViaRef() {
  const ok = await mainRef.value?.copyToClipboard()
  flash(ok ? 'copyToClipboard 返回 true：合成后的 PNG 已写入剪贴板。' : 'copyToClipboard 返回 false：需在 HTTPS 或 localhost 下授予剪贴板写入权限。')
}

function addCustomStamp() {
  if (!customRef.value) return
  const list = customRef.value.getShapes()
  list.push({
    id: `stamp-${Date.now()}`,
    type: 'text',
    x: 420,
    y: 200 + (list.length % 5) * 34,
    text: `外部按钮插入的批注 #${list.length + 1}`,
    fontSize: 20,
    color: '#2563eb',
    bold: true,
    align: 'left',
    bgColor: 'rgba(219, 234, 254, 0.85)'
  })
  customRef.value.setShapes(list)
}

onMounted(() => {
  baseCanvas.value = createHttpSampleCanvas()
  customCanvas.value = createDashboardSampleCanvas()
})
</script>
