<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <button type="button" class="rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-700" data-testid="shot-prog-inject" @click="injectSampleShapes">
        setShapes 注入示例标注组合
      </button>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-prog-append-counter" @click="appendCounter">
        读取-修改-回写：追加序号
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
      class="h-[540px] w-full"
      data-testid="shot-prog-annotator"
      @copy="(ok) => flash(ok ? 'copyToClipboard 返回 true：已复制到剪贴板' : 'copyToClipboard 返回 false：浏览器剪贴板权限受限')"
      @save="(p) => flash(`saveAs 完成：${p.filename}`)"
    />

    <div class="grid grid-cols-1 gap-2 lg:grid-cols-2">
      <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
        <p class="m-0 mb-1 font-semibold text-gray-800">编程接口要点</p>
        <ul class="m-0 list-disc space-y-1 pl-4">
          <li><code>setShapes(shapes)</code> 与手动绘制等价：推入历史栈，注入后可正常 Ctrl+Z 撤销 / 重做。</li>
          <li><code>getShapes()</code> 返回深拷贝的 <code>ScreenshotShape[]</code>，宿主可安全修改后回写。</li>
          <li>坐标基于<b>底图自然像素</b>（本图 1360 × 800），不受适应窗口 / 缩放 / 平移影响。</li>
          <li>「追加序号」演示典型闭环：getShapes 读取 → 计算下一个编号 → push → setShapes 回写。</li>
          <li><code>clearShapes()</code> 也进历史栈，误清可撤销恢复；<code>canUndo</code>/<code>canRedo</code> 是只读计算属性 ref。</li>
        </ul>
        <p v-if="statusText" class="mb-0 mt-2 rounded bg-white px-2 py-1 font-medium text-blue-700" data-testid="shot-prog-status">{{ statusText }}</p>
      </div>
      <pre class="m-0 max-h-44 overflow-auto rounded-lg border border-gray-200 bg-gray-900 p-3 font-mono text-[11px] text-emerald-300" data-testid="shot-prog-json">{{ shapesJson }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotShape } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  getShapes: () => ScreenshotShape[]
  setShapes: (shapes: ScreenshotShape[]) => void
  clearShapes: () => void
  undo: () => void
  redo: () => void
  saveAs: (filename?: string) => Promise<void>
  copyToClipboard: () => Promise<boolean>
  canUndo: { value: boolean }
  canRedo: { value: boolean }
}

const baseCanvas = ref<HTMLCanvasElement | null>(null)
const mainRef = ref<AnnotatorExpose | null>(null)
const shapesJson = ref('[]（尚未读取，点击「getShapes 读取当前标注」或注入示例组合）')
const statusText = ref('')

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
    { id: 'demo-mosaic-ak', type: 'mosaic', x: 380, y: 404, w: 200, h: 22, blockSize: 8 },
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
    {
      id: 'demo-hl',
      type: 'highlighter',
      points: [{ x: 284, y: 368 }, { x: 400, y: 368 }, { x: 520, y: 368 }, { x: 540, y: 368 }],
      color: '#fde047',
      lineWidth: 20
    },
    { id: 'demo-counter-1', type: 'counter', x: 264, y: 366, value: 1, radius: 13, color: '#ffffff', bgColor: '#2563eb' },
    { id: 'demo-counter-2', type: 'counter', x: 840, y: 392, value: 2, radius: 13, color: '#ffffff', bgColor: '#2563eb' }
  ]
}

function injectSampleShapes() {
  mainRef.value?.setShapes(buildSampleShapes())
  flash('已通过 setShapes 注入 7 个标注图形（含荧光笔），可按 Ctrl+Z 撤销验证历史栈。')
}

function appendCounter() {
  if (!mainRef.value) return
  const list = mainRef.value.getShapes()
  const nextValue = list.reduce((max, s) => (s.type === 'counter' ? Math.max(max, s.value) : max), 0) + 1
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
  flash(`已按「读取-修改-回写」闭环追加第 ${nextValue} 号标记。`)
}

function readShapes() {
  refreshJson()
  flash(`当前共有 ${mainRef.value?.getShapes().length ?? 0} 个标注图形，完整 JSON 见右侧预览。`)
}

function callUndo() {
  mainRef.value?.undo()
  flash(`已执行 undo()。canUndo=${mainRef.value?.canUndo.value}，canRedo=${mainRef.value?.canRedo.value}`)
}

function callRedo() {
  mainRef.value?.redo()
  flash(`已执行 redo()。canUndo=${mainRef.value?.canUndo.value}，canRedo=${mainRef.value?.canRedo.value}`)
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

onMounted(() => {
  baseCanvas.value = createHttpSampleCanvas()
})
</script>
