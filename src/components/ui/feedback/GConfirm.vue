<template>
  <Teleport to="body">
    <Transition name="g-confirm" appear>
      <div
        v-if="visible"
        class="g-confirm"
        :style="[densityStyle, { zIndex }]"
        v-bind="$attrs"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="contentId"
      >
        <!-- 遮罩层 -->
        <div class="g-confirm__overlay" @click="handleOverlayClick"></div>
        
        <!-- 对话框 -->
        <div ref="dialogRef" class="g-confirm__dialog" tabindex="-1">
          <!-- 图标 -->
          <div v-if="showIcon" class="g-confirm__icon">
            <component :is="confirmIcon" size="28" />
          </div>
          
          <!-- 内容 -->
          <div class="g-confirm__content">
            <!-- 标题 -->
            <h3 v-if="displayTitle" :id="titleId" class="g-confirm__title">
              {{ displayTitle }}
            </h3>
            
            <!-- 描述 -->
            <div :id="contentId" class="g-confirm__description">
              <slot>{{ displayContent }}</slot>
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="g-confirm__actions">
            <button
              v-if="showCancelButton"
              class="g-confirm__button g-confirm__button--cancel"
              @click="handleCancel"
              :disabled="loading"
            >
              {{ displayCancelText }}
            </button>
            
            <button
              ref="confirmRef"
              type="button"
              class="g-confirm__button g-confirm__button--confirm"
              :class="confirmButtonClass"
              @click="handleConfirm"
              :disabled="loading"
            >
              <GSpinner v-if="loading" type="circle" size="16" color="currentColor" />
              <span :class="{ 'ml-2': loading }">{{ displayConfirmText }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch, getCurrentInstance, onBeforeUnmount } from 'vue'
import { useFeedbackDialog } from './useFeedbackDialog'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

defineOptions({ inheritAttrs: false })
import GSpinner from './GSpinner.vue'
import { feedbackIconMap } from '../../../utils/fasIconMap'
import type { Component } from 'vue'

export interface ConfirmProps {
  density?: ContainerDensity
  modelValue?: boolean
  title?: string
  content?: string
  type?: 'info' | 'success' | 'warning' | 'error'
  showIcon?: boolean
  showCancelButton?: boolean
  confirmText?: string
  cancelText?: string
  confirmButtonType?: 'primary' | 'danger'
  closable?: boolean
  closeOnClickOverlay?: boolean
  beforeConfirm?: () => Promise<boolean> | boolean
  beforeCancel?: () => Promise<boolean> | boolean
}

const { t } = useI18n()

const props = withDefaults(defineProps<ConfirmProps>(), {
  modelValue: false,
  title: undefined,
  content: undefined,
  type: 'warning',
  showIcon: true,
  showCancelButton: true,
  confirmText: undefined,
  cancelText: undefined,
  confirmButtonType: 'primary',
  closable: true,
  closeOnClickOverlay: true
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
  close: []
}>()

const visible = ref(props.modelValue)
const loading = ref(false)

const displayTitle = computed(() => props.title || t('ui.confirm.title'))
const displayContent = computed(() => props.content || t('ui.confirm.content'))
const displayConfirmText = computed(() => props.confirmText || t('ui.confirm.confirm'))
const displayCancelText = computed(() => props.cancelText || t('ui.confirm.cancel'))

const { densityStyle } = useDensity(() => props.density, 'container', 'g-confirm')
const uid = getCurrentInstance()!.uid
const titleId = `g-confirm-title-${uid}`
const contentId = `g-confirm-content-${uid}`
const dialogRef = ref<HTMLElement>()
const confirmRef = ref<HTMLButtonElement>()
let generation = 0
let disposed = false
const invalidate = () => { generation++; loading.value = false }
watch(() => props.modelValue, value => { invalidate(); visible.value = value }, { flush: 'sync' })

const confirmIcon = computed<Component>(() => {
  return feedbackIconMap[props.type] ?? feedbackIconMap.warning
})

const confirmButtonClass = computed(() => {
  return props.confirmButtonType === 'danger' 
    ? 'g-confirm__button--danger' 
    : 'g-confirm__button--primary'
})

const close = () => {
  if (!visible.value || disposed) return
  invalidate()
  visible.value = false
  emit('update:modelValue', false)
}
const runAction = async (action: 'confirm' | 'cancel') => {
  if (!visible.value || loading.value || disposed) return
  const current = ++generation
  const guard = action === 'confirm' ? props.beforeConfirm : props.beforeCancel
  try {
    if (guard) {
      loading.value = true
      const allowed = await guard()
      if (!allowed || current !== generation || disposed || !visible.value) return
    }
    if (action === 'confirm') emit('confirm'); else emit('cancel')
    close()
  } catch (error) {
    if (!disposed && current === generation) console.error(`${action} error:`, error)
  } finally {
    if (current === generation) loading.value = false
  }
}
const handleConfirm = () => runAction('confirm')
const handleCancel = () => runAction('cancel')
const { zIndex, isTop } = useFeedbackDialog({
  visible: () => visible.value,
  root: dialogRef,
  initialFocus: () => confirmRef.value,
  escape: () => { if (props.closable) handleCancel() },
  enter: event => {
    // 原生按钮的 Enter 由 click 处理；文本输入不能误提交确认。
    const target = event.target as HTMLElement | null
    if (target?.closest?.('button, input, textarea, select, a, [contenteditable]')) return
    event.preventDefault()
    handleConfirm()
  },
  changed: value => { if (!value) emit('close') }
})
const handleOverlayClick = () => {
  if (props.closeOnClickOverlay && props.closable && isTop()) handleCancel()
}
onBeforeUnmount(() => { disposed = true; invalidate() })

// 暴露方法
defineExpose({
  close,
  confirm: handleConfirm,
  cancel: handleCancel
})
</script>

<style scoped>
.g-confirm {
  @apply fixed inset-0 z-[2000] flex items-center justify-center p-4;
}

.g-confirm__overlay {
  @apply absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm;
}

.g-confirm__dialog {
  @apply relative bg-white rounded-lg shadow-2xl max-w-md w-full p-6;
  max-height: 90vh;
  overflow-y: auto;
}

.g-confirm__icon {
  @apply text-center mb-4;
}

.g-confirm__icon i {
  @apply text-4xl;
}

.g-confirm__content {
  @apply text-center mb-6;
}

.g-confirm__title {
  @apply text-lg font-semibold text-gray-900 mb-2;
}

.g-confirm__description {
  @apply text-sm text-gray-600 leading-relaxed;
}

.g-confirm__actions {
  @apply flex gap-3 justify-center;
}

.g-confirm__button {
  @apply px-4 py-2 rounded-md text-sm font-medium transition-colors border;
  @apply focus:outline-none focus:ring-2 focus:ring-offset-2;
  @apply disabled:opacity-50 disabled:cursor-not-allowed;
  @apply flex items-center justify-center;
  min-width: 80px;
}

.g-confirm__button--cancel {
  @apply bg-white text-gray-700 border-gray-300;
  @apply hover:bg-gray-50 focus:ring-gray-500;
}

.g-confirm__button--primary {
  @apply bg-blue-600 text-white border-blue-600;
  @apply hover:bg-blue-700 focus:ring-blue-500;
}

.g-confirm__button--danger {
  @apply bg-red-600 text-white border-red-600;
  @apply hover:bg-red-700 focus:ring-red-500;
}

.g-confirm__dialog { padding: var(--g-confirm-density-py, 24px) var(--g-confirm-density-px, 24px); }
.g-confirm__icon { margin-bottom: var(--g-confirm-density-gap, 16px); }
.g-confirm__content { margin-bottom: var(--g-confirm-density-gap, 24px); }
.g-confirm__title { margin-bottom: var(--g-confirm-density-gap, 8px); }
.g-confirm__actions { gap: var(--g-confirm-density-gap, 12px); }
.g-confirm__button { padding: var(--g-confirm-density-py, 8px) var(--g-confirm-density-px, 16px); }

/* 动画 */
.g-confirm-enter-active {
  @apply transition-all duration-300;
}

.g-confirm-leave-active {
  @apply transition-all duration-200;
}

.g-confirm-enter-from {
  @apply opacity-0;
}

.g-confirm-enter-from .g-confirm__dialog {
  @apply scale-95 -translate-y-4;
}

.g-confirm-leave-to {
  @apply opacity-0;
}

.g-confirm-leave-to .g-confirm__dialog {
  @apply scale-95 translate-y-4;
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
  .g-confirm__dialog {
    @apply bg-gray-800 text-white;
  }
  
  .g-confirm__title {
    @apply text-gray-100;
  }
  
  .g-confirm__description {
    @apply text-gray-300;
  }
  
  .g-confirm__button--cancel {
    @apply bg-gray-700 text-gray-300 border-gray-600;
    @apply hover:bg-gray-600;
  }
}
</style>