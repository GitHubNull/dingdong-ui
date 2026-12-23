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
      <DdSearch size="11" class="g-http-search-bar__strip-icon" />
      <span class="g-http-search-bar__strip-text">{{ t('ui.httpViewer.search.expand') }}</span>
      <span class="g-http-search-bar__grip" aria-hidden="true" />
    </div>
    <!-- 展开态（默认）：齿轮设置 + 输入框 + 上/下 + 图钉 + 收起 + 替换行 -->
    <div v-else class="g-http-search-bar__expanded">
    <div class="g-http-search-bar__body">
      <GDropdown trigger="click" placement="top-start" :arrow="false">
        <template #trigger>
          <button
            type="button"
            class="g-http-toolbar__btn g-http-search-bar__settings"
            :title="t('ui.search.options')"
            :aria-label="t('ui.search.options')"
            data-testid="search-settings"
          >
            <DdSettings size="12" />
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
        <DdSearch size="12" class="g-http-search-bar__icon" />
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
          <DdClose size="12" />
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
        <DdArrowUp size="12" />
      </button>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.search.next')"
        :aria-label="t('ui.httpViewer.search.next')"
        data-testid="search-next"
        @click="emit('next')"
      >
        <DdArrowDown size="12" />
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
        <DdPin v-if="!bar.pinned.value" size="12" />
        <DdPinSolid v-else size="12" />
      </button>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.search.collapse')"
        :aria-label="t('ui.httpViewer.search.collapse')"
        data-testid="search-collapse"
        @click="bar.collapse"
      >
        <DdChevronDown size="12" />
      </button>
    </div>
    <div v-if="replaceEnabled" class="g-http-search-bar__replace">
      <input
        v-model="replacement"
        type="text"
        class="g-http-search-bar__input g-http-search-bar__replace-input"
        :placeholder="t('ui.httpViewer.search.replacePlaceholder')"
        data-testid="replace-input"
      />
      <button
        type="button"
        class="g-http-search-bar__replace-btn"
        :class="{ 'g-http-search-bar__replace-btn--active': scope === 'selection' }"
        :aria-pressed="scope === 'selection'"
        :title="scope === 'selection' ? t('ui.httpViewer.search.scopeSelectionTip') : t('ui.httpViewer.search.scopeAllTip')"
        :aria-label="scope === 'selection' ? t('ui.httpViewer.search.scopeSelectionTip') : t('ui.httpViewer.search.scopeAllTip')"
        data-testid="replace-scope"
        @click="toggleScope"
      >
        <HttpScopeSelectionIcon v-if="scope === 'selection'" />
        <HttpScopeAllIcon v-else />
      </button>
      <button
        type="button"
        class="g-http-search-bar__replace-btn"
        :title="t('ui.httpViewer.search.replacePrev')"
        :aria-label="t('ui.httpViewer.search.replacePrev')"
        :disabled="!query"
        data-testid="replace-prev"
        @click="emitReplace('prev')"
      >
        <HttpReplacePrevIcon />
      </button>
      <button
        type="button"
        class="g-http-search-bar__replace-btn"
        :title="t('ui.httpViewer.search.replaceNext')"
        :aria-label="t('ui.httpViewer.search.replaceNext')"
        :disabled="!query"
        data-testid="replace-next"
        @click="emitReplace('next')"
      >
        <HttpReplaceNextIcon />
      </button>
      <button
        type="button"
        class="g-http-search-bar__replace-btn"
        :title="t('ui.httpViewer.search.replaceCurrent')"
        :aria-label="t('ui.httpViewer.search.replaceCurrent')"
        :disabled="!query"
        data-testid="replace-current"
        @click="emitReplace('current')"
      >
        <HttpReplaceCurrentIcon />
      </button>
      <button
        type="button"
        class="g-http-search-bar__replace-btn"
        :title="t('ui.httpViewer.search.replaceAll')"
        :aria-label="t('ui.httpViewer.search.replaceAll')"
        :disabled="!query"
        data-testid="replace-all-btn"
        @click="emitReplace('all')"
      >
        <HttpReplaceAllIcon />
      </button>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdArrowDown, DdArrowUp, DdChevronDown, DdClose, DdPin, DdPinSolid, DdSearch, DdSettings } from '../icon/ddCompatIcons'
import GDropdown from '../feedback/GDropdown.vue'
import {
  HttpReplaceAllIcon,
  HttpReplaceCurrentIcon,
  HttpReplaceNextIcon,
  HttpReplacePrevIcon,
  HttpScopeAllIcon,
  HttpScopeSelectionIcon
} from './httpUtils/httpReplaceIcons'
import { useExpandableSearchBar } from './composables/useExpandableSearchBar'
import { DEFAULT_SEARCH_OPTIONS } from './httpUtils/httpSearch'
import type { SearchOptions } from './httpUtils/httpTypes'
import type { HttpReplaceAction, HttpReplaceRequest, HttpReplaceScope } from './httpUtils/httpReplace'

interface Props {
  matchCount?: number
  activeIndex?: number
  defaults?: Partial<SearchOptions>
  /** 输入防抖 ms */
  debounce?: number
  /** 是否提供替换行（hex 等字节视图可关闭） */
  replaceEnabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  matchCount: 0,
  activeIndex: -1,
  defaults: undefined,
  debounce: 150,
  replaceEnabled: true
})

const emit = defineEmits<{
  search: [query: string, options: SearchOptions]
  prev: []
  next: []
  'update:autoScroll': [value: boolean]
  replace: [payload: HttpReplaceRequest]
}>()

const { t } = useI18n()

const bar = useExpandableSearchBar()
const inputRef = ref<HTMLInputElement>()

const query = ref('')
const options = ref<SearchOptions>({ ...DEFAULT_SEARCH_OPTIONS, ...props.defaults })
const autoScroll = ref(true)
const replacement = ref('')
const scope = ref<HttpReplaceScope>('all')

function toggleScope(): void {
  scope.value = scope.value === 'all' ? 'selection' : 'all'
}

function emitReplace(action: HttpReplaceAction): void {
  emitQuery()
  emit('replace', { query: query.value, options: { ...options.value }, replacement: replacement.value, scope: scope.value, action })
}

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
