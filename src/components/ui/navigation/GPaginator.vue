<template>
  <nav v-if="visible" class="g-paginator" :aria-label="ariaLabel ?? t('ui.paginator.label')" :style="densityStyle" :data-density="density">
    <template v-for="item in tokenItems" :key="item.key">
      <button
        v-if="item.token === 'FirstPageLink'"
        type="button"
        class="g-paginator__button g-paginator__button--first"
        :disabled="firstDisabled"
        :aria-label="t('ui.paginator.first')"
        @click="changePage(0)"
      >
        <DdChevronDoubleLeft size="16" />
      </button>
      <button
        v-else-if="item.token === 'PrevPageLink'"
        type="button"
        class="g-paginator__button g-paginator__button--prev"
        :disabled="firstDisabled"
        :aria-label="t('ui.paginator.previous')"
        @click="changePage(currentState.first - rowsRef)"
      >
        <DdChevronLeft size="16" />
      </button>
      <span v-else-if="item.token === 'PageLinks'" class="g-paginator__pages">
        <button
          v-for="pageIndex in pageLinks"
          :key="pageIndex"
          type="button"
          class="g-paginator__button g-paginator__button--page"
          :class="{ 'g-paginator__button--active': pageIndex === currentState.page }"
          :aria-label="t('ui.paginator.page', { page: pageIndex + 1 })"
          :aria-current="pageIndex === currentState.page ? 'page' : undefined"
          @click="changePage(pageIndex * rowsRef)"
        >
          {{ pageIndex + 1 }}
        </button>
      </span>
      <button
        v-else-if="item.token === 'NextPageLink'"
        type="button"
        class="g-paginator__button g-paginator__button--next"
        :disabled="lastDisabled"
        :aria-label="t('ui.paginator.next')"
        @click="changePage(currentState.first + rowsRef)"
      >
        <DdChevronRight size="16" />
      </button>
      <button
        v-else-if="item.token === 'LastPageLink'"
        type="button"
        class="g-paginator__button g-paginator__button--last"
        :disabled="lastDisabled"
        :aria-label="t('ui.paginator.last')"
        @click="changePage((currentState.pageCount - 1) * rowsRef)"
      >
        <DdChevronDoubleRight size="16" />
      </button>
      <span v-else-if="item.token === 'RowsPerPageDropdown' && rowsOptions.length > 0" class="g-paginator__rows">
        <GSelect
          :model-value="rowsRef"
          :options="rowsOptions"
          size="small"
          :aria-label="t('ui.paginator.rowsPerPage')"
          @update:model-value="changeRows(Number($event))"
        />
      </span>
      <span v-else-if="item.token === 'JumpToPageDropdown'" class="g-paginator__jump-dropdown">
        <GSelect
          :model-value="currentState.page + 1"
          :options="pageJumpOptions"
          size="small"
          :aria-label="t('ui.paginator.jumpToPage')"
          @update:model-value="changePage((Number($event) - 1) * rowsRef)"
        />
      </span>
      <span v-else-if="item.token === 'JumpToPageInput'" class="g-paginator__jump-input">
        <GInput
          v-model="jumpValue"
          type="number"
          size="sm"
          :min="1"
          :max="currentState.pageCount"
          :aria-label="t('ui.paginator.jumpToPage')"
          @keyup.enter="handleJump"
        />
      </span>
      <span
        v-else-if="item.token === 'CurrentPageReport'"
        class="g-paginator__report"
        aria-live="polite"
      >
        {{ pageReport }}
      </span>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdChevronDoubleLeft, DdChevronDoubleRight, DdChevronLeft, DdChevronRight } from '../icon/ddCompatIcons'
import GSelect from '../basic/GSelect.vue'
import GInput from '../basic/GInput.vue'
import type { PageEvent, PaginatorProps } from '../types'
import { useDensity } from '../../../composables/useDensity'
import {
  buildPageLinks,
  formatPageReport,
  paginatorState,
  parsePaginatorTemplate,
  resolvePaginatorTemplate
} from './paginatorUtils'

const { t, locale, messages } = useI18n()

const props = withDefaults(defineProps<PaginatorProps & { ariaLabel?: string }>(), {
  totalRecords: 0,
  rows: 0,
  first: 0,
  pageLinkSize: 5,
  rowsPerPageOptions: undefined,
  template: undefined,
  currentPageReportTemplate: undefined,
  alwaysShow: true,
  ariaLabel: undefined
})

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  page: [event: PageEvent]
}>()

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-paginator')
const firstRef = ref(props.first)
const rowsRef = ref(props.rows)
const jumpValue = ref('')
const windowWidth = ref(typeof window === 'undefined' ? Number.POSITIVE_INFINITY : window.innerWidth)

watch(() => props.first, value => {
  firstRef.value = value
})
watch(() => props.rows, value => {
  rowsRef.value = value
})

const onWindowResize = () => {
  windowWidth.value = window.innerWidth
}
onMounted(() => window.addEventListener('resize', onWindowResize))
onUnmounted(() => window.removeEventListener('resize', onWindowResize))

const currentState = computed(() => paginatorState(firstRef.value, rowsRef.value, props.totalRecords))
const tokens = computed(() => parsePaginatorTemplate(resolvePaginatorTemplate(props.template, windowWidth.value)))
const tokenItems = computed(() => tokens.value.map((token, index) => ({ token, key: `${token}-${index}` })))
const pageLinks = computed(() => buildPageLinks(currentState.value.page, currentState.value.pageCount, props.pageLinkSize))
const visible = computed(() => props.alwaysShow || currentState.value.pageCount > 1)
const firstDisabled = computed(() => currentState.value.page <= 0)
const lastDisabled = computed(() => currentState.value.page >= currentState.value.pageCount - 1)

const rowsOptions = computed(() => (props.rowsPerPageOptions ?? []).map(size => ({ label: String(size), value: size })))
const pageJumpOptions = computed(() =>
  Array.from({ length: currentState.value.pageCount }, (_, i) => ({ label: String(i + 1), value: i + 1 }))
)

const pageReport = computed(() => {
  // 不用 tm()：ESM 构建下其解析结果不随 locale 失效（浏览器实测切语言后仍返回旧语言模板，
  // CJS 测试环境无法复现）。直接读 messages 消息表 + locale.value，天然响应式；
  // 原始模板保留 {first} 等占位符（t 会把它们当插值参数清空），交给 formatPageReport 替换。
  const all = messages.value as Record<string, { ui?: { paginator?: { pageReport?: unknown } } } | undefined>
  const raw = all[locale.value]?.ui?.paginator?.pageReport ?? all['zh-CN']?.ui?.paginator?.pageReport
  return formatPageReport(props.currentPageReportTemplate ?? String(raw ?? ''), {
    first: currentState.value.first,
    rows: rowsRef.value,
    totalRecords: props.totalRecords,
    page: currentState.value.page,
    pageCount: currentState.value.pageCount
  })
})

function changePage(first: number): void {
  const state = paginatorState(first, rowsRef.value, props.totalRecords)
  if (state.first === firstRef.value) return
  firstRef.value = state.first
  emit('update:first', state.first)
  emit('page', state)
}

function changeRows(rows: number): void {
  if (rows === rowsRef.value) return
  rowsRef.value = rows
  emit('update:rows', rows)
  const state = paginatorState(0, rows, props.totalRecords)
  firstRef.value = state.first
  emit('update:first', state.first)
  emit('page', state)
}

function handleJump(): void {
  const page = Number.parseInt(jumpValue.value, 10)
  if (!Number.isNaN(page) && page >= 1 && page <= currentState.value.pageCount) {
    changePage((page - 1) * rowsRef.value)
  }
  jumpValue.value = ''
}
</script>

<style scoped src="./GPaginator.styles.css"></style>
