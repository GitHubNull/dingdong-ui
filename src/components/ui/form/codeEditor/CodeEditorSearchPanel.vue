<template>
  <div
    ref="rootRef"
    class="gce-search"
    @focusin="focused = true"
    @focusout="onFocusOut"
  >
    <div
      class="gce-search__body"
      :class="{ 'gce-search__body--hidden': autoHidden }"
      :aria-hidden="autoHidden"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
    >
      <div class="gce-search__row">
        <div class="gce-search__input-wrap" :class="{ 'gce-search__input-wrap--error': !!(regexError || selectionRequired) }">
          <DdSearch size="13" class="gce-search__lead" />
          <input
            ref="searchInputRef"
            class="gce-search__input"
            type="text"
            :value="query"
            :placeholder="t('ui.codeEditor.searchPlaceholder')"
            :aria-label="t('ui.codeEditor.searchPlaceholder')"
            @input="onQueryInput"
            @keydown="onSearchKeydown"
          />
          <span
            v-if="statusText"
            class="gce-search__status"
            :class="{ 'gce-search__status--muted': !!regexError || selectionRequired || !matchCount }"
            :title="statusText"
          >
            {{ statusText }}
          </span>
        </div>
        <button
          type="button"
          class="gce-search__icon-btn"
          :title="t('ui.codeEditor.prevMatch')"
          :aria-label="t('ui.codeEditor.prevMatch')"
          :disabled="!matchCount"
          @click="emit('prev')"
        >
          <component :is="navigation === 'vertical' ? DdChevronUp : DdChevronLeft" size="14" />
        </button>
        <button
          type="button"
          class="gce-search__icon-btn"
          :title="t('ui.codeEditor.nextMatch')"
          :aria-label="t('ui.codeEditor.nextMatch')"
          :disabled="!matchCount"
          @click="emit('next')"
        >
          <component :is="navigation === 'vertical' ? DdChevronDown : DdChevronRight" size="14" />
        </button>
        <button
          type="button"
          class="gce-search__icon-btn"
          :title="collapsed ? t('ui.codeEditor.expand') : t('ui.codeEditor.collapse')"
          :aria-label="collapsed ? t('ui.codeEditor.expand') : t('ui.codeEditor.collapse')"
          @click="emit('update:collapsed', !collapsed)"
        >
          <component :is="collapsed ? DdChevronUp : DdChevronDown" size="14" />
        </button>
        <button
          type="button"
          class="gce-search__icon-btn"
          :class="{ 'gce-search__icon-btn--active': pinned }"
          :title="pinned ? t('ui.codeEditor.unpin') : t('ui.codeEditor.pin')"
          :aria-label="pinned ? t('ui.codeEditor.unpin') : t('ui.codeEditor.pin')"
          :aria-pressed="pinned"
          @click="emit('update:pinned', !pinned)"
        >
          <component :is="pinned ? DdPinSolid : DdPin" size="14" />
        </button>
        <button
          type="button"
          class="gce-search__icon-btn"
          :title="t('ui.codeEditor.close')"
          :aria-label="t('ui.codeEditor.close')"
          @click="emit('close')"
        >
          <DdClose size="14" />
        </button>
      </div>

      <template v-if="!collapsed">
        <div class="gce-search__row gce-search__row--options">
          <button
            type="button"
            class="gce-search__toggle"
            :class="{ 'gce-search__toggle--active': caseSensitive }"
            :title="t('ui.codeEditor.caseSensitive')"
            :aria-label="t('ui.codeEditor.caseSensitive')"
            :aria-pressed="caseSensitive"
            @click="emit('update:caseSensitive', !caseSensitive)"
          >
            {{ t('ui.codeEditor.caseShort') }}
          </button>
          <button
            type="button"
            class="gce-search__toggle"
            :class="{ 'gce-search__toggle--active': wholeWord }"
            :title="t('ui.codeEditor.wholeWord')"
            :aria-label="t('ui.codeEditor.wholeWord')"
            :aria-pressed="wholeWord"
            @click="emit('update:wholeWord', !wholeWord)"
          >
            {{ t('ui.codeEditor.wholeShort') }}
          </button>
          <button
            type="button"
            class="gce-search__toggle"
            :class="{ 'gce-search__toggle--active': regex }"
            :title="t('ui.codeEditor.regex')"
            :aria-label="t('ui.codeEditor.regex')"
            :aria-pressed="regex"
            @click="emit('update:regex', !regex)"
          >
            {{ t('ui.codeEditor.regexShort') }}
          </button>
          <button
            type="button"
            class="gce-search__toggle"
            :class="{ 'gce-search__toggle--active': inSelection }"
            :title="t('ui.codeEditor.inSelection')"
            :aria-label="t('ui.codeEditor.inSelection')"
            :aria-pressed="inSelection"
            @click="emit('toggle-in-selection')"
          >
            {{ t('ui.codeEditor.selectionShort') }}
          </button>
          <button
            v-if="multiTab"
            type="button"
            class="gce-search__btn gce-search__toggle"
            :class="{ 'gce-search__toggle--active': allTabs }"
            :title="t('ui.codeEditor.allTabsTip')"
            :aria-label="t('ui.codeEditor.allTabsTip')"
            :aria-pressed="allTabs"
            data-testid="gce-all-tabs-toggle"
            @click="emit('update:allTabs', !allTabs)"
          >
            {{ t('ui.codeEditor.allTabsShort') }}
          </button>
          <span v-if="hintText" class="gce-search__hint" :class="{ 'gce-search__hint--error': !!(regexError || selectionRequired) }">
            {{ hintText }}
          </span>
        </div>
        <div class="gce-search__row">
          <div class="gce-search__input-wrap gce-search__input-wrap--replace">
            <DdSwap size="13" class="gce-search__lead" />
            <input
              ref="replaceInputRef"
              class="gce-search__input"
              type="text"
              :value="replacement"
              :placeholder="t('ui.codeEditor.replacePlaceholder')"
              :aria-label="t('ui.codeEditor.replacePlaceholder')"
              @input="onReplaceInput"
              @keydown="onReplaceKeydown"
            />
          </div>
          <button
            type="button"
            class="gce-search__btn"
            :disabled="replaceDisabled"
            data-testid="gce-replace-btn"
            @click="emit('replace')"
          >
            {{ t('ui.codeEditor.replace') }}
          </button>
          <button
            type="button"
            class="gce-search__btn"
            :disabled="replaceDisabled"
            data-testid="gce-replace-all-btn"
            @click="emit('replace-all')"
          >
            {{ t('ui.codeEditor.replaceAll') }}
          </button>
        </div>
        <slot v-if="allTabs" />
      </template>
    </div>

    <div
      v-if="autoHidden"
      class="gce-search__trigger"
      :title="t('ui.codeEditor.searchHintTitle')"
      @mouseenter="hovered = true"
      @click="hovered = true"
    >
      <DdSearch size="12" />
      <span>{{ t('ui.codeEditor.searchHint') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  DdChevronDown,
  DdChevronLeft,
  DdChevronRight,
  DdChevronUp,
  DdClose,
  DdPin,
  DdPinSolid,
  DdSearch,
  DdSwap
} from '../../icon/ddCompatIcons'

const props = defineProps<{
  query: string
  replacement: string
  caseSensitive: boolean
  wholeWord: boolean
  regex: boolean
  inSelection: boolean
  collapsed: boolean
  pinned: boolean
  autoHide: boolean
  navigation: 'vertical' | 'horizontal'
  matchCount: number
  currentIndex: number
  regexError: string
  selectionRequired: boolean
  readonly: boolean
  disabled: boolean
  multiTab?: boolean
  allTabs?: boolean
}>()

const emit = defineEmits<{
  'update:query': [value: string]
  'update:replacement': [value: string]
  'update:caseSensitive': [value: boolean]
  'update:wholeWord': [value: boolean]
  'update:regex': [value: boolean]
  'toggle-in-selection': []
  next: []
  prev: []
  replace: []
  'replace-all': []
  'update:collapsed': [value: boolean]
  'update:pinned': [value: boolean]
  'update:allTabs': [value: boolean]
  close: []
}>()

const { t } = useI18n()
const rootRef = ref<HTMLElement>()
const searchInputRef = ref<HTMLInputElement>()
const replaceInputRef = ref<HTMLInputElement>()
const hovered = ref(false)
const focused = ref(false)

const autoHidden = computed(() => props.autoHide && !props.pinned && !hovered.value && !focused.value)

const statusText = computed(() => {
  if (props.regexError) return t('ui.codeEditor.invalidRegex')
  if (props.selectionRequired) return t('ui.codeEditor.selectionRequired')
  if (!props.query) return ''
  if (!props.matchCount) return t('ui.codeEditor.noMatches')
  return t('ui.codeEditor.matchCount', { current: props.currentIndex + 1, total: props.matchCount })
})

const hintText = computed(() => {
  if (props.regexError) return t('ui.codeEditor.invalidRegex')
  if (props.selectionRequired) return t('ui.codeEditor.selectionRequired')
  return ''
})

const replaceDisabled = computed(() => props.readonly || props.disabled || !props.matchCount || !!props.regexError || props.selectionRequired)

function onQueryInput(event: Event): void {
  emit('update:query', (event.target as HTMLInputElement).value)
}

function onReplaceInput(event: Event): void {
  emit('update:replacement', (event.target as HTMLInputElement).value)
}

function onSearchKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    if (event.shiftKey) emit('prev')
    else emit('next')
    return
  }
  const vertical = props.navigation === 'vertical'
  const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'
  const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
  if (event.key === nextKey && props.matchCount) {
    event.preventDefault()
    emit('next')
  } else if (event.key === prevKey && props.matchCount) {
    event.preventDefault()
    emit('prev')
  }
}

function onReplaceKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (replaceDisabled.value) return
    if (event.shiftKey) emit('replace-all')
    else emit('replace')
  }
}

function onFocusOut(event: FocusEvent): void {
  const next = event.relatedTarget as Node | null
  if (!next || !rootRef.value?.contains(next)) focused.value = false
}

function focusInput(kind: 'search' | 'replace' = 'search'): void {
  if (props.collapsed && kind === 'replace') emit('update:collapsed', false)
  void nextTick(() => {
    const target = kind === 'replace' ? replaceInputRef.value : searchInputRef.value
    target?.focus()
    target?.select()
  })
}

defineExpose({ focusInput })
</script>

<style scoped src="./CodeEditorSearchPanel.styles.css"></style>
