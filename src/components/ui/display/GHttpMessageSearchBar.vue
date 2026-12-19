<template>
  <div
    class="g-http-search-bar"
    :class="{
      'g-http-search-bar--collapsed': !bar.expanded.value,
      'g-http-search-bar--pinned': bar.pinned.value
    }"
    data-testid="g-http-search-bar"
    @mouseenter="bar.onMouseEnter"
    @mouseleave="bar.onMouseLeave"
  >
    <!-- 提示条（折叠态）：底部留余量的悬停热区，悬停高亮预热后展开，点击/回车直接展开 -->
    <div
      v-if="!bar.expanded.value"
      class="g-http-search-bar__strip"
      role="button"
      tabindex="0"
      :title="t('ui.httpViewer.search.expand')"
      :aria-label="t('ui.httpViewer.search.expand')"
      data-testid="search-strip"
      @click="bar.onStripClick"
      @keydown.enter.prevent="bar.onStripClick"
    >
      <span class="g-http-search-bar__grip" aria-hidden="true" />
      <RiSearchLine size="11" class="g-http-search-bar__strip-icon" />
      <span class="g-http-search-bar__strip-text">{{ t('ui.httpViewer.search.expand') }}</span>
      <span class="g-http-search-bar__grip" aria-hidden="true" />
    </div>
    <!-- 展开态（默认）：齿轮设置 + 输入框 + 上/下 + 图钉 + 收起 -->
    <div v-else class="g-http-search-bar__body">
      <GDropdown trigger="click" placement="top-start" :arrow="false">
        <template #trigger>
          <button
            type="button"
            class="g-http-toolbar__btn g-http-search-bar__settings"
            :title="t('ui.search.options')"
            :aria-label="t('ui.search.options')"
            data-testid="search-settings"
          >
            <RiSettingsLine size="14" />
          </button>
        </template>
        <div class="g-http-toolbar__menu" data-testid="search-options-menu">
          <label class="g-http-toolbar__menu-item g-http-toolbar__menu-item--check" data-testid="opt-regex">
            <input type="checkbox" v-model="options.regex" @change="emitQuery" />
            <span>{{ t('ui.search.regex') }}</span>
          </label>
          <label class="g-http-toolbar__menu-item g-http-toolbar__menu-item--check" data-testid="opt-case">
            <input type="checkbox" v-model="options.caseSensitive" @change="emitQuery" />
            <span>{{ t('ui.search.caseSensitive') }}</span>
          </label>
          <label class="g-http-toolbar__menu-item g-http-toolbar__menu-item--check" data-testid="opt-whole-word">
            <input type="checkbox" v-model="options.wholeWord" @change="emitQuery" />
            <span>{{ t('ui.search.wholeWord') }}</span>
          </label>
          <label class="g-http-toolbar__menu-item g-http-toolbar__menu-item--check" data-testid="opt-auto-scroll">
            <input type="checkbox" v-model="autoScroll" />
            <span>{{ t('ui.httpViewer.search.autoScroll') }}</span>
          </label>
        </div>
      </GDropdown>

      <div class="g-http-search-bar__inputwrap">
        <RiSearchLine size="14" class="g-http-search-bar__icon" />
        <input
          ref="inputRef"
          v-model="query"
          type="text"
          class="g-http-search-bar__input"
          :placeholder="t('ui.httpViewer.search.placeholder')"
          data-testid="search-input"
          @input="onInput"
          @keydown.esc.prevent="clearQuery"
          @keydown.enter.prevent="emit('next')"
        />
        <button
          v-if="query"
          type="button"
          class="g-http-search-bar__clear"
          :title="t('ui.search.clear')"
          :aria-label="t('ui.search.clear')"
          data-testid="search-clear"
          @click="clearQuery"
        >
          <RiCloseLine size="13" />
        </button>
      </div>

      <span v-if="query" class="g-http-search-bar__count" data-testid="match-count">
        <template v-if="matchCount > 0">{{ t('ui.httpViewer.search.matchCount', { current: activeIndex + 1, total: matchCount }) }}</template>
        <template v-else>{{ t('ui.httpViewer.search.noMatch') }}</template>
      </span>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.search.prev')"
        :aria-label="t('ui.httpViewer.search.prev')"
        data-testid="search-prev"
        @click="emit('prev')"
      >
        <RiArrowUpLine size="14" />
      </button>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.search.next')"
        :aria-label="t('ui.httpViewer.search.next')"
        data-testid="search-next"
        @click="emit('next')"
      >
        <RiArrowDownLine size="14" />
      </button>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :class="{ 'g-http-search-bar__pin--active': bar.pinned.value }"
        :title="bar.pinned.value ? t('ui.httpViewer.search.unpin') : t('ui.httpViewer.search.pin')"
        :aria-label="bar.pinned.value ? t('ui.httpViewer.search.unpin') : t('ui.httpViewer.search.pin')"
        data-testid="search-pin"
        @click="bar.togglePin"
      >
        <RiPushpinLine v-if="!bar.pinned.value" size="14" />
        <RiPushpinFill v-else size="14" />
      </button>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.search.collapse')"
        :aria-label="t('ui.httpViewer.search.collapse')"
        data-testid="search-collapse"
        @click="bar.collapse"
      >
        <RiArrowDownSLine size="14" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  RiArrowDownLine,
  RiArrowDownSLine,
  RiArrowUpLine,
  RiCloseLine,
  RiPushpinFill,
  RiPushpinLine,
  RiSearchLine,
  RiSettingsLine
} from '@remixicon/vue'
import GDropdown from '../feedback/GDropdown.vue'
import { useExpandableSearchBar } from './composables/useExpandableSearchBar'
import { DEFAULT_SEARCH_OPTIONS } from './httpUtils/httpSearch'
import type { SearchOptions } from './httpUtils/httpTypes'

interface Props {
  matchCount?: number
  activeIndex?: number
  defaults?: Partial<SearchOptions>
  /** 输入防抖 ms */
  debounce?: number
}

const props = withDefaults(defineProps<Props>(), {
  matchCount: 0,
  activeIndex: -1,
  defaults: undefined,
  debounce: 150
})

const emit = defineEmits<{
  search: [query: string, options: SearchOptions]
  prev: []
  next: []
  'update:autoScroll': [value: boolean]
}>()

const { t } = useI18n()

const bar = useExpandableSearchBar()
const inputRef = ref<HTMLInputElement>()

const query = ref('')
const options = ref<SearchOptions>({ ...DEFAULT_SEARCH_OPTIONS, ...props.defaults })
const autoScroll = ref(true)

let debounceTimer: ReturnType<typeof setTimeout> | undefined

watch(autoScroll, v => emit('update:autoScroll', v))

watch(() => props.defaults, v => {
  options.value = { ...DEFAULT_SEARCH_OPTIONS, ...v }
})

function onInput(): void {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(emitQuery, props.debounce)
}

function emitQuery(): void {
  clearTimeout(debounceTimer)
  emit('search', query.value, { ...options.value })
}

function clearQuery(): void {
  query.value = ''
  emitQuery()
}

/** 快捷键打开并聚焦输入框 */
async function openAndFocus(): Promise<void> {
  bar.open()
  await nextTick()
  if (!inputRef.value?.isConnected) return
  inputRef.value.focus()
  inputRef.value.select()
}

defineExpose({ openAndFocus, collapse: bar.collapse, bar })
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
