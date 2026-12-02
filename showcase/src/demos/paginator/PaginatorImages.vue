<template>
  <div class="space-y-2">
    <div class="flex flex-col items-center gap-4">
      <div
        class="flex h-44 w-full max-w-md items-center justify-center rounded-xl text-white shadow-inner"
        :class="currentScene.bg"
      >
        <div class="flex flex-col items-center gap-1 px-4 text-center">
          <span class="text-xs leading-relaxed uppercase tracking-widest opacity-80">
            {{ t('本地渐变画廊', 'Local Gradient Gallery') }}
          </span>
          <span class="text-2xl font-semibold">{{ t(currentScene.captionZh, currentScene.captionEn) }}</span>
          <span class="text-sm tabular-nums opacity-90">
            {{ String(current + 1).padStart(2, '0') }} / {{ String(scenes.length).padStart(2, '0') }}
          </span>
        </div>
      </div>
      <GPaginator
        v-model:first="first"
        :rows="1"
        :total-records="scenes.length"
        template="FirstPageLink PrevPageLink JumpToPageDropdown NextPageLink LastPageLink"
        :aria-label="t('渐变画廊分页', 'Gradient gallery pagination')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{ t('当前卡片', 'Current card') }}：{{ t(currentScene.captionZh, currentScene.captionEn) }} · {{ t('跳页下拉可直接选第 1–12 页', 'Use the jump-to-page dropdown to pick page 1–12 directly') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Images：rows=1、totalRecords=12，使用首 / 上 / 跳页下拉 / 下 / 末页翻卡；卡片为 12 张本地渐变图，不引用外链图片。', 'Official Images: rows=1 and totalRecords=12 with first / prev / jump-to-page / next / last; the gallery uses 12 local gradient cards and no external images.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPaginator } from '../../../../src/components/ui/navigation/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Scene {
  captionZh: string
  captionEn: string
  bg: string
}

const scenes: Scene[] = [
  { captionZh: '极光', captionEn: 'Aurora', bg: 'bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-700' },
  { captionZh: '沙丘', captionEn: 'Dunes', bg: 'bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500' },
  { captionZh: '雪山', captionEn: 'Snow Peak', bg: 'bg-gradient-to-br from-sky-200 via-sky-400 to-blue-700' },
  { captionZh: '森林', captionEn: 'Forest', bg: 'bg-gradient-to-br from-lime-300 via-emerald-500 to-green-800' },
  { captionZh: '海岸', captionEn: 'Coastline', bg: 'bg-gradient-to-br from-cyan-300 via-teal-400 to-blue-600' },
  { captionZh: '晚霞', captionEn: 'Sunset', bg: 'bg-gradient-to-br from-yellow-300 via-orange-500 to-rose-600' },
  { captionZh: '星空', captionEn: 'Starry Sky', bg: 'bg-gradient-to-br from-indigo-500 via-purple-600 to-slate-900' },
  { captionZh: '花海', captionEn: 'Blossom Field', bg: 'bg-gradient-to-br from-pink-300 via-fuchsia-400 to-purple-600' },
  { captionZh: '湖泊', captionEn: 'Lake', bg: 'bg-gradient-to-br from-teal-200 via-cyan-500 to-indigo-600' },
  { captionZh: '峡谷', captionEn: 'Canyon', bg: 'bg-gradient-to-br from-orange-400 via-red-500 to-rose-800' },
  { captionZh: '冰川', captionEn: 'Glacier', bg: 'bg-gradient-to-br from-sky-300 via-indigo-300 to-violet-500' },
  { captionZh: '草原', captionEn: 'Grassland', bg: 'bg-gradient-to-br from-lime-300 via-green-500 to-teal-700' }
]

const first = ref(0)
const current = computed(() => Math.min(Math.max(first.value, 0), scenes.length - 1))
const currentScene = computed(() => scenes[current.value])
</script>
