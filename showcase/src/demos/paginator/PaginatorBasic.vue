<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GPaginator
        v-model:first="first"
        v-model:rows="rows"
        :total-records="totalRecords"
        :rows-per-page-options="[10, 20, 30]"
        @page="lastEvent = $event"
      />
    </div>
    <p class="text-xs text-gray-500 tabular-nums">{{ stateText }}</p>
    <p class="text-xs text-gray-500">
      {{ logText || t('尚未翻页：点击首 / 上 / 下 / 末页按钮或页码试试。', 'No page event yet: try the first / prev / next / last buttons or a page link.') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：totalRecords=120 搭配每页条数下拉；首 / 上 / 下 / 末页与页码点击都会抛出 page 事件回显状态。', 'Official Basic: totalRecords=120 with the rows-per-page dropdown; first / prev / next / last and page links all emit page events echoed below.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPaginator } from '../../../../src/components/ui/navigation/index.ts'
import type { PageEvent } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const totalRecords = 120
const first = ref(0)
const rows = ref(10)
const lastEvent = ref<PageEvent | null>(null)

const pageCount = computed(() => Math.ceil(totalRecords / rows.value))
const currentPage = computed(() => Math.floor(first.value / rows.value) + 1)

const stateText = computed(() =>
  t(
    `第 ${currentPage.value}/${pageCount.value} 页 · first=${first.value} · rows=${rows.value}`,
    `Page ${currentPage.value}/${pageCount.value} · first=${first.value} · rows=${rows.value}`
  )
)

const logText = computed(() => {
  const event = lastEvent.value
  if (!event) return ''
  return t(
    `翻到第 ${event.page + 1}/${event.pageCount} 页 · first=${event.first} · rows=${event.rows}`,
    `Moved to page ${event.page + 1}/${event.pageCount} · first=${event.first} · rows=${event.rows}`
  )
})
</script>
