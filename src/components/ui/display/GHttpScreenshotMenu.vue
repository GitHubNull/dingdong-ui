<template>
  <GDropdown ref="dropdownRef" trigger="click" placement="bottom-end" :arrow="false">
    <template #trigger>
      <button
        type="button"
        class="g-http-toolbar__btn"
        :title="t('ui.httpViewer.screenshot.button')"
        :aria-label="t('ui.httpViewer.screenshot.button')"
        data-testid="screenshot-menu-btn"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          data-testid="screenshot-camera-icon"
        >
          <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.2l1.7-2.7h7.2L17.3 7h2.2A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-9Z" />
          <circle cx="12" cy="12.8" r="3.5" />
        </svg>
      </button>
    </template>
    <div class="g-http-toolbar__menu g-http-toolbar__menu--scope" data-testid="screenshot-menu">
      <div class="g-http-toolbar__menu-title">{{ t('ui.httpViewer.screenshot.button') }}</div>
      <button
        v-for="item in items"
        :key="item.scope"
        type="button"
        class="g-http-toolbar__menu-item"
        :data-scope="item.scope"
        :data-testid="`screenshot-scope-${item.scope}`"
        @click="onSelect(item.scope)"
      >
        <component :is="item.icon" size="14" class="g-http-toolbar__menu-icon" />
        <span>{{ item.label }}</span>
      </button>
    </div>
  </GDropdown>
</template>

<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import GDropdown from '../feedback/GDropdown.vue'
import {
  HttpScopeCurrentIcon, HttpScopeHorizontalIcon, HttpScopeRequestIcon,
  HttpScopeResponseIcon, HttpScopeScrollIcon, HttpScopeVerticalIcon
} from './httpUtils/httpScreenshotIcons'
import type { ViewerPanels } from './httpUtils/httpViewerProps'
import type { HttpScreenshotScope } from './httpUtils/httpCaptureSnapshot'

const props = withDefaults(defineProps<{
  panels?: ViewerPanels
}>(), {
  panels: 'both'
})

const emit = defineEmits<{
  select: [scope: HttpScreenshotScope]
}>()

const { t } = useI18n()

const ICONS: Record<HttpScreenshotScope, Component> = {
  current: HttpScopeCurrentIcon,
  request: HttpScopeRequestIcon,
  response: HttpScopeResponseIcon,
  horizontal: HttpScopeHorizontalIcon,
  vertical: HttpScopeVerticalIcon,
  scroll: HttpScopeScrollIcon
}

const items = computed<Array<{ scope: HttpScreenshotScope; label: string; icon: Component }>>(() => {
  const scopes: HttpScreenshotScope[] = props.panels === 'both'
    ? ['current', 'request', 'response', 'horizontal', 'vertical', 'scroll']
    : ['current', 'scroll']
  return scopes.map((scope) => ({
    scope,
    label: t(`ui.httpViewer.screenshot.${scope}`),
    icon: ICONS[scope]
  }))
})

const dropdownRef = ref<{ close: () => void } | null>(null)
function onSelect(scope: HttpScreenshotScope): void {
  dropdownRef.value?.close()
  emit('select', scope)
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
