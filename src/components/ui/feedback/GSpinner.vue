<template>
  <div
    :class="spinnerClasses"
    :style="spinnerStyle"
    role="status"
    :aria-label="t('ui.spinner.loading')"
  >
    <!-- 圆圈加载器 -->
    <svg
      v-if="type === 'circle'"
      width="100%"
      height="100%"
      viewBox="0 0 50 50"
      class="g-spinner__svg"
    >
      <circle
        class="g-spinner__circle-bg"
        cx="25"
        cy="25"
        r="20"
        fill="none"
        :stroke="bgColor"
        :style="bgColor ? undefined : { stroke: DEFAULT_BG_COLOR }"
        stroke-width="4"
      />
      <circle
        class="g-spinner__circle"
        cx="25"
        cy="25"
        r="20"
        fill="none"
        :stroke="color"
        :style="color ? undefined : { stroke: DEFAULT_COLOR }"
        stroke-width="4"
        stroke-linecap="round"
        stroke-dasharray="31.416"
        stroke-dashoffset="31.416"
      />
    </svg>
    
    <!-- 点状加载器 -->
    <div v-else-if="type === 'dots'" class="g-spinner__dots">
      <div
        v-for="i in 3"
        :key="i"
        class="g-spinner__dot"
        :style="{ backgroundColor: resolvedColor, animationDelay: `${(i - 1) * 0.1}s` }"
      ></div>
    </div>
    
    <!-- 条状加载器 -->
    <div v-else-if="type === 'bars'" class="g-spinner__bars">
      <div
        v-for="i in 5"
        :key="i"
        class="g-spinner__bar"
        :style="{ backgroundColor: resolvedColor, animationDelay: `${(i - 1) * 0.1}s` }"
      ></div>
    </div>
    
    <!-- 脉冲加载器 -->
    <div
      v-else-if="type === 'pulse'"
      class="g-spinner__pulse"
      :style="{ backgroundColor: resolvedColor }"
    ></div>
    
    <!-- 自定义内容 -->
    <slot v-else></slot>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

export interface SpinnerProps {
  density?: ControlDensity
  type?: 'circle' | 'dots' | 'bars' | 'pulse'
  size?: string | number
  color?: string
  bgColor?: string
  speed?: 'slow' | 'normal' | 'fast'
  customClass?: string
}

const { t } = useI18n()

const props = withDefaults(defineProps<SpinnerProps>(), {
  type: 'circle',
  speed: 'normal'
})

const { densityStyle, tokens } = useDensity(() => props.density, 'control', 'g-spinner')
const effectiveSize = computed(() => props.size ?? tokens.value?.iconSize ?? 32)
const DEFAULT_COLOR = 'rgb(var(--c-blue-500, 24 144 255))'
const DEFAULT_BG_COLOR = 'rgb(var(--c-gray-100, 240 240 240))'
const resolvedColor = computed(() => props.color || DEFAULT_COLOR)

const spinnerClasses = computed(() => {
  const classes = [
    'g-spinner',
    `g-spinner--${props.type}`,
    `g-spinner--${props.speed}`
  ]
  
  if (props.customClass) {
    classes.push(props.customClass)
  }
  
  return classes
})

const spinnerStyle = computed(() => {
  const size = typeof effectiveSize.value === 'number' || /^\d+(\.\d+)?$/.test(String(effectiveSize.value))
    ? `${effectiveSize.value}px` : String(effectiveSize.value)
  return {
    ...densityStyle.value,
    width: size,
    height: size
  }
})

</script>

<style scoped>
.g-spinner {
  @apply inline-block;
}

/* 圆圈加载器 */
.g-spinner--circle .g-spinner__svg {
  @apply animate-spin;
}

.g-spinner--circle.g-spinner--slow .g-spinner__svg {
  animation-duration: 2s;
}

.g-spinner--circle.g-spinner--fast .g-spinner__svg {
  animation-duration: 0.8s;
}

.g-spinner__circle-bg {
  opacity: 0.2;
}

.g-spinner__circle {
  animation: g-spinner-circle 1.5s ease-in-out infinite;
}

@keyframes g-spinner-circle {
  0% {
    stroke-dasharray: 1, 150;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -35;
  }
  100% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -124;
  }
}

/* 点状加载器 */
.g-spinner__dots {
  @apply flex items-center justify-center;
  width: 100%;
  height: 100%;
  gap: 12.5%;
}

.g-spinner__dot {
  @apply rounded-full;
  width: 20%;
  height: 20%;
  animation: g-spinner-dots 1.4s ease-in-out infinite both;
}

.g-spinner--slow .g-spinner__dot {
  animation-duration: 2s;
}

.g-spinner--fast .g-spinner__dot {
  animation-duration: 1s;
}

@keyframes g-spinner-dots {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 条状加载器 */
.g-spinner__bars {
  @apply flex items-end justify-center h-full;
  gap: 12.5%;
}

.g-spinner__bar {
  @apply rounded-sm;
  width: 15%;
  animation: g-spinner-bars 1.2s ease-in-out infinite;
}

.g-spinner--slow .g-spinner__bar {
  animation-duration: 1.8s;
}

.g-spinner--fast .g-spinner__bar {
  animation-duration: 0.8s;
}

@keyframes g-spinner-bars {
  0%, 40%, 100% {
    height: 20%;
    opacity: 0.5;
  }
  20% {
    height: 100%;
    opacity: 1;
  }
}

/* 脉冲加载器 */
.g-spinner__pulse {
  @apply rounded-full w-full h-full;
  animation: g-spinner-pulse 1.5s ease-in-out infinite;
}

.g-spinner--slow .g-spinner__pulse {
  animation-duration: 2.5s;
}

.g-spinner--fast .g-spinner__pulse {
  animation-duration: 1s;
}

@keyframes g-spinner-pulse {
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

/* 响应式大小 */
.g-spinner--small {
  @apply w-4 h-4;
}

.g-spinner--medium {
  @apply w-8 h-8;
}

.g-spinner--large {
  @apply w-12 h-12;
}
</style>