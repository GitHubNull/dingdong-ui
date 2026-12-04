<template>
  <Teleport to="body">
    <Transition name="g-drawer" appear @after-enter="emit('afterOpen')" @after-leave="emit('afterClose')">
      <div
        v-if="visible || (hasOpened && !destroyOnClose)"
        v-show="visible"
        ref="rootEl"
        class="g-drawer"
        :style="densityStyle"
        :data-density="density"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
      >
        <!-- 遮罩层 -->
        <div 
          v-if="mask"
          class="g-drawer__overlay"
          @click="handleOverlayClick"
        ></div>
        
        <!-- 抽屉容器 -->
        <div
          :class="drawerClasses"
          :style="drawerStyle"
        >
          <!-- 头部 -->
          <div v-if="title || closable || $slots.title" class="g-drawer__header">
            <div class="g-drawer__title">
              <slot name="title">
                <h3 v-if="title" :id="titleId" class="g-drawer__title-text">
                  {{ title }}
                </h3>
              </slot>
            </div>
            
            <button
              v-if="closable"
              class="g-drawer__close"
              @click="handleClose"
              :aria-label="displayCloseText"
            >
              <RiCloseLine size="16" />
            </button>
          </div>
          
          <!-- 内容区域 -->
          <div class="g-drawer__body">
            <slot></slot>
          </div>
          
          <!-- 底部 -->
          <div v-if="$slots.footer" class="g-drawer__footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch, onUnmounted } from 'vue'
import { RiCloseLine } from '@remixicon/vue'
import { useFeedbackDialog } from '../feedback/useFeedbackDialog'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

interface DrawerProps {
  density?: ContainerDensity
  modelValue?: boolean
  title?: string
  placement?: 'left' | 'right' | 'top' | 'bottom'
  width?: string | number
  height?: string | number
  mask?: boolean
  maskClosable?: boolean
  closable?: boolean
  closeText?: string
  destroyOnClose?: boolean
  keyboard?: boolean
  zIndex?: number
  size?: 'small' | 'medium' | 'large'
  level?: string | string[]
  beforeClose?: () => Promise<boolean> | boolean
}

const { t } = useI18n()

const props = withDefaults(defineProps<DrawerProps>(), {
  modelValue: false,
  placement: 'right',
  width: 400,
  height: 300,
  mask: true,
  maskClosable: true,
  closable: true,
  closeText: undefined,
  destroyOnClose: false,
  keyboard: true,
  zIndex: 1000,
  size: 'medium'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  open: []
  close: []
  afterOpen: []
  afterClose: []
}>()

const { density, densityStyle } = useDensity(() => props.density, 'container', 'g-drawer')
const visible = ref(props.modelValue)
const hasOpened = ref(visible.value)
watch(visible, value => { if (value) hasOpened.value = true })

const displayCloseText = computed(() => props.closeText || t('ui.drawer.close'))

// 生成唯一ID
const titleId = `g-drawer-title-${Date.now()}`

watch(() => props.modelValue, value => { visible.value = value })
watch(visible, (value, previous) => {
  if (value !== props.modelValue) emit('update:modelValue', value)
  if (value) emit('open')
  else if (previous) emit('close')
}, { immediate: true })

const drawerClasses = computed(() => {
  return [
    'g-drawer__container',
    `g-drawer__container--${props.placement}`,
    `g-drawer__container--${props.size}`
  ]
})

const drawerStyle = computed(() => {
  const styles: Record<string, string> = {
    zIndex: props.zIndex.toString()
  }
  
  // 根据位置设置尺寸
  if (props.placement === 'left' || props.placement === 'right') {
    const width = typeof props.width === 'number' ? `${props.width}px` : props.width
    styles.width = width
  } else {
    const height = typeof props.height === 'number' ? `${props.height}px` : props.height
    styles.height = height
  }
  
  return styles
})

let closing = false
let revision = 0
let disposed = false
watch(() => props.modelValue, () => { revision++; closing = false }, { flush: 'sync' })
onUnmounted(() => { disposed = true; revision++ })
const close = async () => {
  if (!visible.value || closing || disposed) return
  const request = revision
  closing = true
  try {
    if (props.beforeClose && !await props.beforeClose()) return
    if (!disposed && revision === request) visible.value = false
  } catch (error) {
    console.error('Drawer beforeClose error:', error)
  } finally {
    if (revision === request) closing = false
  }
}

const handleClose = () => {
  close()
}

const handleOverlayClick = () => {
  if (props.maskClosable) {
    close()
  }
}

// 焦点转移、顶层 ESC 与滚动锁与反馈弹层共享同一有效弹层栈
const rootEl = ref<HTMLElement>()
useFeedbackDialog({
  visible: () => visible.value,
  root: rootEl,
  escape: () => { if (props.keyboard) void close() },
  initialFocus: () => rootEl.value?.querySelector<HTMLElement>('.g-drawer__close') ?? undefined
})

// 暴露方法
defineExpose({
  close
})
</script>

<style scoped>
.g-drawer {
  @apply fixed inset-0;
}

.g-drawer__overlay {
  @apply absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm;
}

.g-drawer__container {
  @apply absolute bg-white shadow-2xl flex flex-col;
  @apply max-h-full overflow-hidden;
}

/* 位置样式 */
.g-drawer__container--left {
  @apply left-0 top-0 h-full;
}

.g-drawer__container--right {
  @apply right-0 top-0 h-full;
}

.g-drawer__container--top {
  @apply top-0 left-0 w-full;
}

.g-drawer__container--bottom {
  @apply bottom-0 left-0 w-full;
}

/* 尺寸变体 */
.g-drawer__container--small {
  @apply text-sm;
}

.g-drawer__container--large {
  @apply text-base;
}

.g-drawer[data-density] .g-drawer__header,
.g-drawer[data-density] .g-drawer__body,
.g-drawer[data-density] .g-drawer__footer {
  padding: var(--g-drawer-density-py) var(--g-drawer-density-px);
}

.g-drawer[data-density] .g-drawer__footer {
  gap: var(--g-drawer-density-gap);
}

/* 头部 */
.g-drawer__header {
  @apply flex items-center justify-between p-4 border-b border-gray-200;
  @apply flex-shrink-0;
}

.g-drawer__title {
  @apply flex-1 min-w-0;
}

.g-drawer__title-text {
  @apply text-lg font-semibold text-gray-900 m-0 truncate;
}

.g-drawer__container--small .g-drawer__title-text {
  @apply text-base;
}

.g-drawer__container--large .g-drawer__title-text {
  @apply text-xl;
}

.g-drawer__close {
  @apply ml-4 p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100;
  @apply transition-colors flex-shrink-0;
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1;
}

/* 内容区域 */
.g-drawer__body {
  @apply flex-1 overflow-y-auto p-4;
}

.g-drawer__container--small .g-drawer__body {
  @apply p-3;
}

.g-drawer__container--large .g-drawer__body {
  @apply p-6;
}

/* 底部 */
.g-drawer__footer {
  @apply flex-shrink-0 p-4 border-t border-gray-200;
  @apply flex justify-end gap-2;
}

.g-drawer__container--small .g-drawer__footer {
  @apply p-3;
}

.g-drawer__container--large .g-drawer__footer {
  @apply p-6;
}

/* 动画 */
.g-drawer-enter-active {
  @apply transition-all duration-300;
}

.g-drawer-leave-active {
  @apply transition-all duration-200;
}

.g-drawer-enter-from {
  @apply opacity-0;
}

.g-drawer-enter-from .g-drawer__container--left {
  @apply -translate-x-full;
}

.g-drawer-enter-from .g-drawer__container--right {
  @apply translate-x-full;
}

.g-drawer-enter-from .g-drawer__container--top {
  @apply -translate-y-full;
}

.g-drawer-enter-from .g-drawer__container--bottom {
  @apply translate-y-full;
}

.g-drawer-leave-to {
  @apply opacity-0;
}

.g-drawer-leave-to .g-drawer__container--left {
  @apply -translate-x-full;
}

.g-drawer-leave-to .g-drawer__container--right {
  @apply translate-x-full;
}

.g-drawer-leave-to .g-drawer__container--top {
  @apply -translate-y-full;
}

.g-drawer-leave-to .g-drawer__container--bottom {
  @apply translate-y-full;
}

/* 响应式 */
@media (max-width: 640px) {
  .g-drawer__container--left,
  .g-drawer__container--right {
    @apply w-full max-w-sm;
  }
  
  .g-drawer__container--top,
  .g-drawer__container--bottom {
    @apply h-full max-h-80;
  }
}

/* 暗色模式 */
@media (prefers-color-scheme: dark) {
  .g-drawer__container {
    @apply bg-gray-800;
  }
  
  .g-drawer__header,
  .g-drawer__footer {
    @apply border-gray-700;
  }
  
  .g-drawer__title-text {
    @apply text-gray-100;
  }
  
  .g-drawer__close {
    @apply text-gray-400 hover:text-gray-300 hover:bg-gray-700;
  }
}
</style>