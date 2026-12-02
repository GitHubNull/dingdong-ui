<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GOrderList
        v-model="movies"
        v-model:selection="selection"
        data-key="title"
        breakpoint="575px"
        scroll-height="20rem"
        class="w-full max-w-md"
        :list-aria-label="t('电影排序列表', 'Movie ordering list')"
        @reorder="onReorder"
      >
        <template #option="{ option, index }">
          <div class="flex w-full min-w-0 items-center gap-3">
            <span class="w-4 shrink-0 text-right text-sm tabular-nums opacity-70">{{ index + 1 }}</span>
            <span class="text-sm truncate">{{ option.title }}</span>
            <span class="ml-auto flex shrink-0 items-center gap-1">
              <RiStarFill size="12" class="text-amber-400" />
              <span class="text-xs tabular-nums opacity-70">{{ option.rating }}</span>
            </span>
            <span class="shrink-0 text-xs tabular-nums opacity-60">{{ option.year }}</span>
          </div>
        </template>
      </GOrderList>
    </div>
    <p class="text-xs text-gray-500">
      {{ selection.length ? t(`已选 ${selection.length} 部，用左侧按钮上移 / 置顶 / 下移 / 置底`, `${selection.length} selected: move up / to top / down / to bottom with the buttons`) : t('先点击条目选中，再用左侧按钮调整顺序', 'Click a movie to select it, then reorder with the buttons') }}{{ reorderLog ? ' · ' + reorderLog : '' }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：序号随重排实时更新，选中条目后通过四向按钮调整顺序，reorder 事件回显最近操作。', 'Official Basic: the numbering updates live while reordering; select a movie and use the four buttons, with the reorder event echoing the last action.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GOrderList } from '../../../../src/components/ui/display/index.ts'
import type { ListReorderEvent } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Movie {
  title: string
  year: number
  rating: number
}

const movies = ref<Movie[]>([
  { title: 'The Shawshank Redemption', year: 1994, rating: 4.9 },
  { title: 'Inception', year: 2010, rating: 4.8 },
  { title: 'Interstellar', year: 2014, rating: 4.9 },
  { title: 'The Dark Knight', year: 2008, rating: 4.9 },
  { title: 'Pulp Fiction', year: 1994, rating: 4.7 },
  { title: 'Baby Driver', year: 2017, rating: 4.4 },
  { title: 'Whiplash', year: 2014, rating: 4.8 },
  { title: 'Eternal Sunshine of the Spotless Mind', year: 2004, rating: 4.7 },
  { title: 'La La Land', year: 2016, rating: 4.5 },
  { title: 'Parasite', year: 2019, rating: 4.8 }
])

const selection = ref<Movie[]>([])

const lastDirection = ref<ListReorderEvent['direction'] | null>(null)

const directionZh: Record<ListReorderEvent['direction'], string> = {
  up: '上移',
  top: '置顶',
  down: '下移',
  bottom: '置底'
}
const directionEn: Record<ListReorderEvent['direction'], string> = {
  up: 'moved up',
  top: 'moved to top',
  down: 'moved down',
  bottom: 'moved to bottom'
}

const reorderLog = computed(() => {
  if (!lastDirection.value) return ''
  return t(`最近操作：${directionZh[lastDirection.value]}`, `Last action: ${directionEn[lastDirection.value]}`)
})

function onReorder(event: ListReorderEvent): void {
  lastDirection.value = event.direction
}
</script>
