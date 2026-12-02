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
        :list-aria-label="t('待看清单', 'Watchlist')"
      >
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <span>{{ t('待看清单', 'Watchlist') }}</span>
            <span class="text-xs font-normal text-gray-500 tabular-nums">
              {{ t('已选', 'Selected') }} {{ selection.length }}/{{ movies.length }}
            </span>
          </div>
        </template>
        <template #option="{ option, selected }">
          <div class="flex w-full min-w-0 items-center gap-2">
            <GCheckbox :model-value="selected" tabindex="-1" class="pointer-events-none" aria-hidden="true" />
            <span class="truncate">{{ option.title }}</span>
            <span class="ml-auto shrink-0 text-xs tabular-nums opacity-60">{{ option.year }}</span>
          </div>
        </template>
      </GOrderList>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('已选', 'Selected') }}：{{ selection.length ? selection.map(item => item.title).join(' / ') : t('无', 'none') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Checkbox：行首 GCheckbox 展示选中态，点击行多选，选中后仍可用左侧按钮重排。', 'Official Checkbox: the leading GCheckbox mirrors the selected state; click rows to multi-select, then reorder with the buttons.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import { GOrderList } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Movie {
  title: string
  year: number
}

const movies = ref<Movie[]>([
  { title: 'The Shawshank Redemption', year: 1994 },
  { title: 'Inception', year: 2010 },
  { title: 'Interstellar', year: 2014 },
  { title: 'The Dark Knight', year: 2008 },
  { title: 'Pulp Fiction', year: 1994 },
  { title: 'Baby Driver', year: 2017 },
  { title: 'Whiplash', year: 2014 },
  { title: 'Eternal Sunshine of the Spotless Mind', year: 2004 },
  { title: 'La La Land', year: 2016 },
  { title: 'Parasite', year: 2019 }
])

const selection = ref<Movie[]>([])
</script>
