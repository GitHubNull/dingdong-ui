<template>
  <nav class="g-breadcrumb" :aria-label="displayAriaLabel" :style="densityStyle" :data-density="density">
    <ol class="g-breadcrumb__list">
      <li
        v-for="{ item, index, hidden } in visibleItems"
        :key="item.key ?? index"
        :class="getItemClasses(item, index)"
      >
        <template v-if="hidden">
          <button type="button" class="g-breadcrumb__overflow" :aria-label="hidden" :title="hidden" @click="expanded = true">…</button>
          <span class="g-breadcrumb__separator" aria-hidden="true">
            <slot name="separator" :index="index - 1">
              <template v-if="separator !== undefined">{{ separator }}</template>
              <component v-else :is="resolveFasIcon(separatorIcon)" size="12" />
            </slot>
          </span>
        </template>
        <!-- 可点击链接 -->
        <component
          v-if="(item.to || item.href) && !item.disabled"
          :is="item.to ? linkComponent : 'a'"
          :to="item.to"
          :href="item.href ?? (linkComponent === 'a' && typeof item.to === 'string' ? item.to : undefined)"
          :class="getLinkClasses(item, index)"
          @click="handleClick(item, index)"
        >
          <component :is="resolveFasIcon(item.icon)" v-if="item.icon" size="14" class="g-breadcrumb__icon" />
          {{ item.label }}
        </component>
        
        <!-- 不可点击文本 -->
        <span
          v-else
          :class="getLinkClasses(item, index)"
        >
          <component :is="resolveFasIcon(item.icon)" v-if="item.icon" size="14" class="g-breadcrumb__icon" />
          {{ item.label }}
        </span>
        
        <!-- 分隔符 -->
        <span
          v-if="index < items.length - 1"
          class="g-breadcrumb__separator"
        >
          <slot name="separator" :index="index">
            <template v-if="separator !== undefined">{{ separator }}</template>
            <component v-else :is="resolveFasIcon(separatorIcon)" size="12" />
          </slot>
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

export interface BreadcrumbItem {
  key?: string | number
  label: string
  to?: string | object  // Vue Router to
  href?: string         // 普通链接
  icon?: string
  disabled?: boolean
}

interface Props {
  density?: ControlDensity
  items: BreadcrumbItem[]
  separator?: string
  separatorIcon?: string
  maxItems?: number
  linkComponent?: string
  ariaLabel?: string
  size?: 'small' | 'medium' | 'large'
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  separatorIcon: 'fas fa-chevron-right',
  linkComponent: 'router-link',
  ariaLabel: undefined,
  size: 'medium'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-breadcrumb')
const expanded = ref(false)
watch(() => [props.maxItems, props.items], () => { expanded.value = false })
const visibleItems = computed(() => {
  const entries = props.items.map((item, index) => ({ item, index, hidden: '' }))
  const limit = props.maxItems
  if (expanded.value || limit === undefined || !Number.isFinite(limit) || limit < 1 || entries.length <= limit) return entries
  const count = Math.floor(limit)
  const tailStart = entries.length - (count === 1 ? 1 : count - 1)
  const hiddenStart = count === 1 ? 0 : 1
  const tail = entries.slice(tailStart)
  tail[0].hidden = entries.slice(hiddenStart, tailStart).map(entry => entry.item.label).join(' / ')
  return count === 1 ? tail : [entries[0], ...tail]
})

const displayAriaLabel = computed(() => props.ariaLabel || t('ui.breadcrumb.label'))

const emit = defineEmits<{
  click: [item: BreadcrumbItem, index: number]
}>()

const getItemClasses = (item: BreadcrumbItem, index: number): string => {
  const classes = ['g-breadcrumb__item']
  
  classes.push(`g-breadcrumb__item--${props.size}`)
  
  if (index === props.items.length - 1) {
    classes.push('g-breadcrumb__item--current')
  }
  
  if (item.disabled) {
    classes.push('g-breadcrumb__item--disabled')
  }
  
  return classes.join(' ')
}

const getLinkClasses = (item: BreadcrumbItem, index: number): string => {
  const classes = ['g-breadcrumb__link']
  
  if (item.to || item.href) {
    classes.push('g-breadcrumb__link--clickable')
  }
  
  if (index === props.items.length - 1) {
    classes.push('g-breadcrumb__link--current')
  }
  
  if (item.disabled) {
    classes.push('g-breadcrumb__link--disabled')
  }
  
  return classes.join(' ')
}

const handleClick = (item: BreadcrumbItem, index: number) => {
  if (!item.disabled) {
    emit('click', item, index)
  }
}
</script>

<style scoped>
.g-breadcrumb {
  @apply w-full;
}

.g-breadcrumb__list {
  @apply flex items-center flex-wrap gap-1 list-none p-0 m-0;
}

.g-breadcrumb__item {
  @apply flex items-center;
}

.g-breadcrumb__item--small {
  @apply text-xs;
}

.g-breadcrumb__item--medium {
  @apply text-sm;
}

.g-breadcrumb__item--large {
  @apply text-base;
}

.g-breadcrumb__item--current {
  @apply font-medium;
}

.g-breadcrumb__item--disabled {
  @apply opacity-50;
}

.g-breadcrumb__link {
  @apply flex items-center gap-1 text-gray-600 transition-colors;
}

.g-breadcrumb__link--clickable {
  @apply hover:text-primary-600 cursor-pointer;
}

.g-breadcrumb__link--current {
  @apply text-gray-900 cursor-default;
}

.g-breadcrumb__link--disabled {
  @apply cursor-not-allowed text-gray-400;
}

.g-breadcrumb__overflow {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.g-breadcrumb__icon {
  @apply text-xs;
}

.g-breadcrumb__separator {
  @apply mx-2 text-gray-400 select-none;
}

.g-breadcrumb__separator svg {
  @apply text-xs;
}

.g-breadcrumb[data-density] .g-breadcrumb__list {
  gap: var(--g-breadcrumb-density-gap);
}

.g-breadcrumb[data-density] .g-breadcrumb__link {
  gap: var(--g-breadcrumb-density-gap);
  padding: var(--g-breadcrumb-density-py) var(--g-breadcrumb-density-px);
}

.g-breadcrumb[data-density] .g-breadcrumb__separator {
  margin-left: var(--g-breadcrumb-density-gap);
  margin-right: var(--g-breadcrumb-density-gap);
}

/* Remove router-link default styles */
.g-breadcrumb__link[data-v-router-link] {
  @apply no-underline;
}
</style>