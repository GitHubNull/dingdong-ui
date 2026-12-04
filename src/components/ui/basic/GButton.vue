<template>
  <button
    type="button"
    :class="[buttonClasses, { 'g-button--icon-only': iconOnly, 'g-button--fixed-icon': iconOnly && hasExplicitSize }]"
    :style="densityStyle"
    :data-density="density"
    :disabled="disabled || loading"
    :title="titleBinding"
    :aria-label="ariaBinding"
    :aria-pressed="group?.exclusive.value ? isActive : undefined"
    @click="handleClick"
  >
    <span v-if="loading" class="g-button__loading">
      <i class="loading-spinner"></i>
    </span>

    <!-- 垂直布局: 图标在上，文字在下 -->
    <template v-if="layout === 'vertical' && !loading">
      <span v-if="hasIcon" class="g-button__icon-vertical" aria-hidden="true">
        <slot v-if="$slots.icon" name="icon" />
        <component v-else-if="iconComponent" :is="iconComponent" :size="iconSize" />
        <slot v-else-if="iconOnly" />
      </span>
      <span v-if="!iconOnly" class="g-button__text-vertical">
        <slot />
      </span>
    </template>

    <!-- 水平布局: 图标在左，文字在右 -->
    <template v-else-if="!loading">
      <span v-if="hasIcon" class="g-button__icon" aria-hidden="true">
        <slot v-if="$slots.icon" name="icon" />
        <component v-else-if="iconComponent" :is="iconComponent" :size="iconSize" />
        <slot v-else-if="iconOnly" />
      </span>
      <span v-if="!iconOnly" class="g-button__text">
        <slot />
      </span>
    </template>
  </button>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, useAttrs, useSlots, inject, onUnmounted } from 'vue'
import { BUTTON_GROUP_KEY } from './buttonGroupContext'
import { isControlDisabled } from './controlState'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import type { Component } from 'vue'
import type { ButtonProps as Props } from '../types/basic'
import { useDensity } from '../../../composables/useDensity'

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  layout: 'horizontal',
  disabled: false,
  loading: false,
  iconOnly: false,
  title: undefined
})

const { density, densityStyle, tokens } = useDensity(() => props.density, 'control', 'g-button')
const group = inject(BUTTON_GROUP_KEY, undefined)
const buttonId = Symbol('button')
const isActive = computed(() => Boolean(group?.exclusive.value && group.active.value === buttonId))
const resolvedSize = computed(() => props.size ?? group?.size.value ?? 'md')
const hasExplicitSize = computed(() => props.size !== undefined || group?.size.value !== undefined)
onUnmounted(() => {
  if (group?.active.value === buttonId) group.active.value = undefined
})

// icon 字符串（'fas fa-xxx' 或短名 'xxx'）→ Remix Icon 组件
const iconComponent = computed<Component | null>(() => {
  return resolveFasIcon(props.icon)
})

const iconSize = computed(() => {
  if (props.iconOnly && !hasExplicitSize.value && tokens.value) return String(tokens.value.iconSize)
  const sizeMap: Record<string, string> = {
    xs: '12',
    sm: '14',
    md: '16',
    lg: '18',
    xl: '20'
  }
  return sizeMap[resolvedSize.value] ?? '16'
})

const slots = useSlots()
const attrs = useAttrs()

const hasIcon = computed(() => {
  return Boolean(slots.icon) || Boolean(iconComponent.value) || props.iconOnly
})

// iconOnly 模式下用 title（或图标名）补齐 title/aria-label
const ariaLabelFallback = computed(() => {
  return props.title || props.icon || t('ui.button.defaultLabel')
})

const externalAriaLabel = computed(() => {
  const value = attrs['aria-label']
  return typeof value === 'string' ? value : ''
})

const titleBinding = computed(() => {
  if (!props.iconOnly) return props.title
  return props.title || externalAriaLabel.value || ariaLabelFallback.value
})

const ariaBinding = computed(() => {
  if (!props.iconOnly) return undefined
  return externalAriaLabel.value || props.title || ariaLabelFallback.value
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClasses = computed(() => {
  const baseClasses = [
    'g-button', // 添加统一的CSS类名用于分组样式
    'inline-flex justify-center border-0 rounded-lg font-medium cursor-pointer transition-all duration-200 ease-in-out outline-none',
    'focus:ring-2 focus:ring-offset-1'
  ]
  
  // 布局相关的类
  if (props.layout === 'vertical') {
    baseClasses.push('flex-col items-center gap-1')
  } else {
    baseClasses.push('items-center gap-2')
  }

  // Size classes - 根据布局和iconOnly调整
  const sizeClasses = {
    xs: (() => {
      if (props.iconOnly) return 'h-6 w-6 p-0'
      if (props.layout === 'vertical') return 'px-2 py-1 text-xs'
      return 'px-2 py-1 text-xs'
    })(),
    sm: (() => {
      if (props.iconOnly) return 'h-7 w-7 p-0'
      if (props.layout === 'vertical') return 'px-3 py-1.5 text-xs'
      return 'px-3 py-1 text-sm'
    })(),
    md: (() => {
      if (props.iconOnly) return 'h-8 w-8 p-0'
      if (props.layout === 'vertical') return 'px-4 py-2 text-sm'
      return 'px-4 py-2 text-base'
    })(),
    lg: (() => {
      if (props.iconOnly) return 'h-9 w-9 p-0'
      if (props.layout === 'vertical') return 'px-5 py-3 text-base'
      return 'px-5 py-2.5 text-lg'
    })(),
    xl: (() => {
      if (props.iconOnly) return 'h-10 w-10 p-0'
      if (props.layout === 'vertical') return 'px-6 py-4 text-lg'
      return 'px-6 py-3 text-xl'
    })()
  }

  // Variant classes
  const variantClasses = {
    primary: 'bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-500',
    secondary: 'bg-gray-500 text-white hover:bg-gray-600 focus:ring-gray-500',
    success: 'bg-success-500 text-white hover:bg-success-600 focus:ring-success-500',
    warning: 'bg-warning-500 text-white hover:bg-warning-600 focus:ring-warning-500',
    danger: 'bg-danger-500 text-white hover:bg-danger-600 focus:ring-danger-500',
    info: 'bg-cyan-500 text-white hover:bg-cyan-600 focus:ring-cyan-500',
    toolbar: 'bg-white text-gray-600 border border-gray-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 focus:ring-blue-500 shadow-sm',
    action: 'bg-gray-100 text-gray-600 hover:bg-gray-200 focus:ring-primary-500',
    icon: 'bg-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:ring-primary-500'
  }

  // 禁用态用可读灰阶，避免白字/图标叠在白底上；loading 保留 variant 背景以便 spinner 可见
  const disabledClasses = 'bg-gray-100 text-gray-500 shadow-none'
  const stateClasses = []
  if (isActive.value) stateClasses.push('active')
  if (props.disabled && !props.loading) {
    stateClasses.push('cursor-not-allowed')
  }
  if (props.loading) {
    stateClasses.push('cursor-wait')
  }

  return [
    ...baseClasses,
    sizeClasses[resolvedSize.value],
    props.disabled && !props.loading ? disabledClasses : variantClasses[props.variant],
    ...stateClasses
  ].join(' ')
})

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading && !isControlDisabled(event.currentTarget as HTMLButtonElement)) {
    if (group?.exclusive.value) group.active.value = buttonId
    emit('click', event)
  }
}
</script>

<style scoped>
.loading-spinner {
  display: inline-block;
  box-sizing: border-box;
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 工具栏按钮的激活状态 */
.g-button.active {
  @apply bg-blue-100 text-blue-700 border-blue-400;
}

/* 工具栏按钮的激活状态悬停效果 */
.g-button.active:hover {
  @apply bg-blue-200 text-blue-800 border-blue-500;
}

/* 图标容器：避免 SVG 作为块级元素另起一行 */
.g-button__icon,
.g-button__icon-vertical {
  @apply flex items-center justify-center shrink-0;
}

/* 垂直布局样式 */
.g-button__icon-vertical {
  @apply text-lg;
}

.g-button__text-vertical {
  @apply text-center leading-tight;
}

/* 确保垂直布局的按钮有合适的最小宽度 */
.g-button.flex-col {
  @apply min-w-12;
}

/* 不同尺寸的最小宽度 */
.g-button.flex-col.text-xs {
  @apply min-w-10;
}

.g-button.flex-col.text-sm {
  @apply min-w-12;
}

.g-button.flex-col.text-base {
  @apply min-w-14;
}

.g-button.flex-col.text-lg {
  @apply min-w-16;
}
.g-button[data-density] { gap: var(--g-button-density-gap); }
.g-button[data-density]:not(.g-button--fixed-icon) {
  box-sizing: border-box;
  min-height: var(--g-button-density-min-height);
  padding: var(--g-button-density-py) var(--g-button-density-px);
}
.g-button[data-density].g-button--icon-only:not(.g-button--fixed-icon) {
  width: var(--g-button-density-min-height);
  height: var(--g-button-density-min-height);
  min-width: 0;
  padding: 0;
}
</style>