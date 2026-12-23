<template>
  <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
    <!-- 左侧：宿主外部水印表单（v-model:watermark 双向绑定） -->
    <div class="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-700 xl:col-span-3">
      <p class="m-0 font-semibold text-gray-800">外部表单（v-model:watermark）</p>
      <label class="flex items-center justify-between">
        <span>启用水印</span>
        <input v-model="watermark.enabled" type="checkbox" class="h-4 w-4 accent-blue-600" data-testid="shot-wmd-enabled" />
      </label>
      <label class="block">
        <span class="mb-1 block">文字</span>
        <input v-model="watermark.text" type="text" class="w-full rounded border border-gray-300 bg-white px-2 py-1.5" data-testid="shot-wmd-text" />
      </label>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <span class="mb-1 block">颜色</span>
          <input v-model="watermark.color" type="color" class="h-8 w-full cursor-pointer rounded border border-gray-300 bg-white p-0.5" />
        </label>
        <label class="block">
          <span class="mb-1 block">字号</span>
          <input v-model.number="watermark.fontSize" type="number" min="10" max="120" class="w-full rounded border border-gray-300 bg-white px-2 py-1" />
        </label>
      </div>
      <label class="block">
        <span class="mb-1 flex justify-between"><span>不透明度</span><code>{{ watermark.opacity?.toFixed(2) }}</code></span>
        <input v-model.number="watermark.opacity" type="range" min="0.02" max="1" step="0.02" class="w-full accent-blue-600" />
      </label>
      <label class="block">
        <span class="mb-1 flex justify-between"><span>旋转角度</span><code>{{ watermark.angle }}°</code></span>
        <input v-model.number="watermark.angle" type="range" min="-90" max="90" step="5" class="w-full accent-blue-600" />
      </label>

      <div class="border-t border-gray-200 pt-3">
        <p class="m-0 mb-1 font-semibold text-gray-800">密度联动（1–5，步进 0.5）</p>
        <label class="block">
          <span class="mb-1 flex justify-between"><span>密度</span><code>{{ density.toFixed(1) }}</code></span>
          <input
            :value="density"
            type="range"
            min="1"
            max="5"
            step="0.5"
            class="w-full accent-blue-600"
            data-testid="shot-wmd-density"
            @input="applyDensity(Number(($event.target as HTMLInputElement).value))"
          />
        </label>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <label class="block">
            <span class="mb-1 block">水平间距 gapX</span>
            <input v-model.number="watermark.gapX" type="number" min="60" max="800" step="10" class="w-full rounded border border-gray-300 bg-white px-2 py-1" data-testid="shot-wmd-gap-x" />
          </label>
          <label class="block">
            <span class="mb-1 block">垂直间距 gapY</span>
            <input v-model.number="watermark.gapY" type="number" min="40" max="800" step="10" class="w-full rounded border border-gray-300 bg-white px-2 py-1" data-testid="shot-wmd-gap-y" />
          </label>
        </div>
        <p class="m-0 mt-1 leading-4 text-gray-500">拖密度滑块按 gapX = 200×2^(3-d) 联动；手动改间距后，滑块会按 log2 反算密度（当前 {{ density.toFixed(1) }}）。</p>
      </div>
    </div>

    <!-- 右侧：标注器 + 说明 -->
    <div class="flex flex-col gap-2 xl:col-span-9">
      <GScreenshotAnnotator
        v-model:watermark="watermark"
        :image="imageCanvas"
        filename="watermark-density.png"
        class="h-[560px] w-full"
        data-testid="shot-wmd-annotator"
      />
      <p class="m-0 text-xs leading-5 text-gray-500">
        左侧外部表单与工具条内置水印面板写的是同一个 <code>v-model:watermark</code>：在工具条点水印按钮打开内置面板改动，左侧表单的值会同步回显；
        反之亦然。密度滑块默认 3，对应默认间距 gapX=200 / gapY=130；拖到 5 水印最密、拖到 1 最疏。画布上的平铺预览与导出 PNG 完全一致（另存即可验证）。
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotWatermark } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

const imageCanvas = ref<HTMLCanvasElement | null>(null)
const watermark = ref<ScreenshotWatermark>({
  enabled: true,
  text: '机密 · 仅限内部评审',
  color: '#64748b',
  fontSize: 22,
  opacity: 0.16,
  angle: -30,
  gapX: 200,
  gapY: 130
})

const density = computed(() => {
  const gx = Math.max(1, watermark.value.gapX ?? 200)
  const raw = 3 - Math.log2(gx / 200)
  return Math.min(5, Math.max(1, Math.round(raw * 2) / 2))
})

function applyDensity(d: number) {
  const clamped = Math.min(5, Math.max(1, d))
  const gapX = Math.min(800, Math.max(60, Math.round(200 * Math.pow(2, 3 - clamped))))
  const gapY = Math.min(800, Math.max(40, Math.round((gapX * 130) / 200)))
  watermark.value = { ...watermark.value, gapX, gapY }
}

onMounted(() => {
  imageCanvas.value = createHttpSampleCanvas()
})
</script>
