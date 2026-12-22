<template>
  <div :class="avatarClasses" :style="avatarStyle">
    <!-- Image avatar -->
    <img
      v-if="src && !imageError"
      :src="src"
      :alt="alt"
      class="g-avatar__image"
      @error="handleImageError"
      @load="handleImageLoad"
    />
    
    <!-- Icon avatar -->
    <component
      :is="avatarIcon"
      v-else-if="avatarIcon"
      size="16"
      class="g-avatar__icon"
    />
    
    <!-- Text avatar -->
    <span
      v-else-if="displayText"
      class="g-avatar__text"
      :style="textStyle"
    >
      {{ displayText }}
    </span>
    
    <!-- Default user icon -->
    <DdUser
      v-else
      size="16"
      class="g-avatar__icon"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'
import { DdUser } from '../icon/ddCompatIcons'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import type { Component } from 'vue'

interface Props {
  density?: ControlDensity
  src?: string
  alt?: string
  icon?: string
  size?: number | 'small' | 'medium' | 'large'
  shape?: 'circle' | 'square'
  gap?: number
  text?: string
  backgroundColor?: string
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  shape: 'circle',
  backgroundColor: 'rgb(var(--c-gray-100, 243 244 246))',
  color: 'rgb(var(--c-gray-500, 107 114 128))'
})

const { tokens, densityStyle } = useDensity(() => props.density, 'control', 'g-avatar')
const effectiveSize = computed(() => props.size ?? 'medium')
const sideLength = computed(() => typeof props.size === 'number' ? props.size
  : props.size === undefined && tokens.value ? tokens.value.minHeight + 2 * tokens.value.py
  : { small: 24, medium: 32, large: 48 }[effectiveSize.value as 'small' | 'medium' | 'large'])
const textStyle = computed(() => {
  const gap = `${props.gap ?? Math.min(tokens.value?.py ?? 4, Math.max(0, (sideLength.value - 20) / 2))}px`
  return { paddingLeft: gap, paddingRight: gap }
})
const imageError = ref(false)
watch(() => props.src, () => { imageError.value = false })

// icon 属性（'fas fa-xxx' 或短名）→ Remix Icon 组件
const avatarIcon = computed<Component | null>(() => {
  return resolveFasIcon(props.icon)
})

const avatarClasses = computed(() => {
  const baseClasses = [
    'g-avatar',
    'inline-flex items-center justify-center font-medium overflow-hidden flex-shrink-0'
  ]

  // Shape classes
  if (props.shape === 'circle') {
    baseClasses.push('rounded-full')
  } else {
    baseClasses.push('rounded-lg')
  }

  // Size classes
  const sizeClasses = {
    small: 'w-6 h-6 text-xs',
    medium: 'w-8 h-8 text-sm',
    large: 'w-12 h-12 text-lg'
  }

  if (typeof effectiveSize.value === 'string') {
    baseClasses.push(sizeClasses[effectiveSize.value])
  }

  return baseClasses.join(' ')
})

const avatarStyle = computed(() => {
  const style: Record<string, string> = {
    ...densityStyle.value,
    backgroundColor: props.backgroundColor,
    color: props.color
  }
  if (tokens.value) {
    style.boxSizing = 'border-box'
    style.padding = `${tokens.value.py}px`
    if (props.size === undefined) {
      style.width = `${sideLength.value}px`
      style.height = `${sideLength.value}px`
    }
  }

  if (typeof props.size === 'number') {
    style.width = `${props.size}px`
    style.height = `${props.size}px`
    style.fontSize = `${Math.max(props.size / 3, 12)}px`
  }

  return style
})

const displayText = computed(() => {
  if (!props.text) return ''
  
  // Extract initials from text
  const words = props.text.trim().split(/\s+/)
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase()
  } else {
    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase()
  }
})

const handleImageError = () => {
  imageError.value = true
}

const handleImageLoad = () => {
  imageError.value = false
}
</script>

<style scoped>
.g-avatar__image {
  @apply w-full h-full object-cover;
}

.g-avatar__icon {
  @apply text-current;
}

.g-avatar__text {
  @apply font-semibold select-none;
}
</style>