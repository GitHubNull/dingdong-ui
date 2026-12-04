<template>
  <Teleport to="body">
    <Transition name="modal" appear>
      <div
        v-if="modelValue || (hasOpened && !destroyOnClose)"
        v-show="modelValue"
        :style="{ zIndex }"
        v-bind="$attrs"
        class="g-modal-overlay"
        :class="{ 'g-modal-overlay--fullscreen': size === 'fullscreen' }"
        @click="handleOverlayClick"
      >
        <div class="g-modal-container">
          <div ref="dialogRef" :class="modalClasses" :style="modalStyle" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1" @click.stop>
            <!-- Header -->
            <div v-if="$slots.header || title || closable" class="g-modal__header" :style="areaStyle('header')">
              <div class="g-modal__title">
                <slot name="header">
                  <h3 v-if="title">{{ title }}</h3>
                </slot>
              </div>
              <div class="g-modal__header-actions">
                <slot name="header-actions"></slot>
                <button
                  v-if="closable"
                  class="g-modal__close"
                  :title="t('ui.modal.close')"
                  :aria-label="t('ui.modal.close')"
                  @click="handleClose"
                >
                  <RiCloseLine size="16" />
                </button>
              </div>
            </div>

            <!-- Body -->
            <div class="g-modal__body" :class="bodyClass" :style="areaStyle('body')">
              <slot></slot>
            </div>

            <!-- Footer -->
            <div v-if="$slots.footer" class="g-modal__footer" :style="areaStyle('footer')">
              <slot name="footer"></slot>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import { RiCloseLine } from '@remixicon/vue'
import { useFeedbackDialog } from './useFeedbackDialog'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

defineOptions({ inheritAttrs: false })

interface Props {
  density?: ContainerDensity
  modelValue: boolean
  title?: string
  width?: string | number
  height?: string | number
  closable?: boolean
  maskClosable?: boolean
  closeOnEscape?: boolean
  destroyOnClose?: boolean
  size?: 'small' | 'medium' | 'large' | 'xlarge' | 'fullscreen'
  bodyClass?: string
  compact?: boolean
  /** 仅压缩页头内边距，不影响正文与页脚 */
  compactHeader?: boolean
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  closable: true,
  maskClosable: true,
  closeOnEscape: true,
  destroyOnClose: false,
  size: 'medium',
  compact: undefined,
  compactHeader: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
  open: []
}>()

const { densityStyle, tokens, isExplicit } = useDensity(() => props.density, 'container', 'g-modal')
const areaStyle = (area: 'header' | 'body' | 'footer') => {
  if (area === 'body' && props.bodyClass?.split(/\s+/).includes('g-modal__body--flush')) return { padding: '0px' }
  const explicitLegacy = props.compact !== undefined || (area === 'header' && props.compactHeader !== undefined)
  if (tokens.value && (isExplicit.value || !explicitLegacy)) {
    return { padding: `${tokens.value.py}px ${tokens.value.px}px`, gap: `${tokens.value.gap}px` }
  }
  const compact = props.compact || (area === 'header' && props.compactHeader)
  return { padding: compact ? (area === 'body' ? '12px 16px' : '8px 16px') : '16px 24px',
    ...(area === 'footer' ? { gap: props.compact ? '8px' : '12px' } : {}) }
}

const modalClasses = computed(() => {
  const baseClasses = [
    'g-modal',
    'bg-white rounded-lg shadow-2xl transform transition-all',
    ...(props.compact ? ['g-modal--compact'] : []),
    ...(props.compactHeader ? ['g-modal--compact-header'] : [])
  ]

  // Size classes
  const sizeClasses = {
    small: 'w-96 max-w-sm',
    medium: 'w-[32rem] max-w-md',
    large: 'w-[48rem] max-w-2xl',
    xlarge: 'w-[88rem] max-w-[95vw] h-[85vh]',
    fullscreen: 'w-full h-full max-w-none rounded-none'
  }

  const classes = [...baseClasses]
  if (props.width === undefined && props.height === undefined) classes.push(sizeClasses[props.size])
  if (props.size === 'fullscreen') classes.push('g-modal--fullscreen')
  return classes.join(' ')
})

// 运行时动态宽高必须用内联样式；动态拼接的 Tailwind 任意值类不会被编译
const modalStyle = computed(() => {
  const style: Record<string, string | number> = { ...densityStyle.value }
  if (props.width !== undefined) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
    style.maxWidth = '95vw'
  }
  if (props.height !== undefined) style.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  return style
})

const dialogRef = ref<HTMLElement>()
const hasOpened = ref(props.modelValue)
watch(() => props.modelValue, value => { if (value) hasOpened.value = true })
const handleClose = () => { if (props.modelValue) emit('update:modelValue', false) }
const { zIndex, handleBodyScroll, isTop } = useFeedbackDialog({
  visible: () => props.modelValue,
  root: dialogRef,
  escape: () => { if (props.closeOnEscape) handleClose() },
  changed: visible => { if (visible) emit('open'); else emit('close') }
})
const handleOverlayClick = () => { if (props.maskClosable && isTop()) handleClose() }

defineExpose({ handleBodyScroll })
</script>

<style scoped>
.g-modal-overlay {
  @apply fixed inset-0 z-[2000] bg-black bg-opacity-50 backdrop-blur-sm;
}

.g-modal-container {
  @apply flex items-center justify-center min-h-full p-4;
}

.g-modal {
  @apply relative max-h-[90vh] overflow-hidden flex flex-col;
}

.g-modal--fullscreen {
  max-height: 100%;
  height: 100%;
  width: 100%;
  border-radius: 0;
  box-shadow: none;
}

.g-modal-overlay--fullscreen .g-modal-container {
  height: 100%;
  padding: 0;
}

.g-modal__header {
  @apply flex items-center justify-between px-6 py-4 border-b border-gray-200;
}

.g-modal__title h3 {
  @apply text-lg font-semibold text-gray-900;
}

.g-modal__header-actions {
  @apply flex items-center gap-1;
}

.g-modal__close {
  @apply p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

.g-modal__body {
  @apply min-h-0 flex-1 overflow-y-auto px-6 py-4;
}

.g-modal__body--flush {
  padding: 0;
  overflow: hidden;
}

.g-modal__footer {
  @apply flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50;
}

.g-modal--compact .g-modal__header {
  @apply px-4 py-2;
}

.g-modal--compact .g-modal__title h3 {
  @apply text-base;
}

.g-modal--compact .g-modal__close {
  @apply p-1;
}

.g-modal--compact .g-modal__body {
  @apply px-4 py-3;
}

.g-modal--compact .g-modal__footer {
  @apply gap-2 px-4 py-2;
}

.g-modal--compact-header .g-modal__header {
  @apply px-4 py-2;
}

/* Transition animations */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .g-modal,
.modal-leave-active .g-modal {
  transition: all 0.3s ease;
}

.modal-enter-from .g-modal {
  transform: scale(0.9) translateY(-20px);
}

.modal-leave-to .g-modal {
  transform: scale(0.9) translateY(-20px);
}
</style>