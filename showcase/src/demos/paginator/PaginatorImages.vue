<template>
  <div class="space-y-2">
    <div class="flex flex-col items-center gap-4">
      <div class="relative h-44 w-full max-w-md overflow-hidden rounded-xl text-white shadow-inner">
        <img
          :src="currentScene.image"
          :alt="t(currentScene.captionZh, currentScene.captionEn)"
          class="h-full w-full object-cover"
        />
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/25 px-4 text-center">
          <span class="text-xs leading-relaxed uppercase tracking-widest opacity-90">
            {{ t('本地实景画廊', 'Local Photo Gallery') }}
          </span>
          <span class="text-2xl font-semibold drop-shadow">{{ t(currentScene.captionZh, currentScene.captionEn) }}</span>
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
        :aria-label="t('实景画廊分页', 'Photo gallery pagination')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{ t('当前卡片', 'Current card') }}：{{ t(currentScene.captionZh, currentScene.captionEn) }} · {{ t('跳页下拉可直接选第 1–12 页', 'Use the jump-to-page dropdown to pick page 1–12 directly') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Images：rows=1、totalRecords=12，使用首 / 上 / 跳页下拉 / 下 / 末页翻卡；卡片为 12 张本地免费开源实景图（来源/许可见 showcase/public/images/README.md）。', 'Official Images: rows=1 and totalRecords=12 with first / prev / jump-to-page / next / last; the gallery uses 12 local free open-source photos (credits in showcase/public/images/README.md).') }}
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
  image: string
}

const scenes: Scene[] = [
  { captionZh: '极光', captionEn: 'Aurora', image: '/images/scenes/scene-01.webp' },
  { captionZh: '沙丘', captionEn: 'Dunes', image: '/images/scenes/scene-02.webp' },
  { captionZh: '雪山', captionEn: 'Snow Peak', image: '/images/scenes/scene-03.webp' },
  { captionZh: '森林', captionEn: 'Forest', image: '/images/scenes/scene-04.webp' },
  { captionZh: '海岸', captionEn: 'Coastline', image: '/images/scenes/scene-05.webp' },
  { captionZh: '晚霞', captionEn: 'Sunset', image: '/images/scenes/scene-06.webp' },
  { captionZh: '星空', captionEn: 'Starry Sky', image: '/images/scenes/scene-07.webp' },
  { captionZh: '花海', captionEn: 'Blossom Field', image: '/images/scenes/scene-08.webp' },
  { captionZh: '湖泊', captionEn: 'Lake', image: '/images/scenes/scene-09.webp' },
  { captionZh: '峡谷', captionEn: 'Canyon', image: '/images/scenes/scene-10.webp' },
  { captionZh: '冰川', captionEn: 'Glacier', image: '/images/scenes/scene-11.webp' },
  { captionZh: '草原', captionEn: 'Grassland', image: '/images/scenes/scene-12.webp' }
]

const first = ref(0)
const current = computed(() => Math.min(Math.max(first.value, 0), scenes.length - 1))
const currentScene = computed(() => scenes[current.value])
</script>
