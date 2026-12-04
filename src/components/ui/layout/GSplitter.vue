<template>
  <div 
    :class="splitterClasses"
    :style="densityStyle"
    ref="splitterRef"
  >
    <div 
      class="g-splitter__panel"
      :style="firstPanelStyle"
      v-show="!isSmallScreen"
    >
      <slot name="first"></slot>
    </div>
    
    <div
      :class="resizerClasses"
      v-show="!isSmallScreen"
      @mousedown="startResize"
      @touchstart="startResize"
    >
      <div class="g-splitter__resizer-line"></div>
    </div>
    
    <div 
      class="g-splitter__panel"
      :style="secondPanelStyle"
    >
      <slot name="second"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSplitterDrag } from './composables/useSplitterDrag'
import { useDensity } from '../../../composables/useDensity'
import type { SplitterProps } from '../types/layout'

const props = withDefaults(defineProps<SplitterProps>(), {
  layout: 'horizontal',
  split: 50,
  minSize: 50,
  disabled: false,
  resizerWidth: 4,
  persistent: false,
  persistentKey: 'gsplitter-split',
  responsive: false,
  breakpoint: 768
})

const emit = defineEmits<{
  'update:split': [value: number]
  'resize-start': []
  'resize-end': [split: number]
  resize: [split: number]
}>()

const { densityStyle } = useDensity(() => props.density, 'container', 'g-splitter')
const splitterRef = ref<HTMLElement>()

const { currentSplit, isResizing, isSmallScreen, startResize } = useSplitterDrag(props, splitterRef, emit)

const splitterClasses = computed(() => {
  const baseClasses = ['g-splitter']
  
  if (props.layout === 'vertical') {
    baseClasses.push('g-splitter--vertical')
  } else {
    baseClasses.push('g-splitter--horizontal')
  }
  
  if (isResizing.value) {
    baseClasses.push('g-splitter--resizing')
  }
  
  return baseClasses.join(' ')
})

const resizerClasses = computed(() => {
  const baseClasses = ['g-splitter__resizer']
  
  if (props.layout === 'vertical') {
    baseClasses.push('g-splitter__resizer--vertical')
  } else {
    baseClasses.push('g-splitter__resizer--horizontal')
  }
  
  if (props.disabled) {
    baseClasses.push('g-splitter__resizer--disabled')
  }
  
  return baseClasses.join(' ')
})

const firstPanelStyle = computed(() => {
  if (props.layout === 'vertical') {
    return { height: `${currentSplit.value}%` }
  } else {
    return { width: `${currentSplit.value}%` }
  }
})

const secondPanelStyle = computed(() => {
  if (isSmallScreen.value) return props.layout === 'vertical' ? { height: '100%' } : { width: '100%' }
  if (props.layout === 'vertical') {
    return { height: `${100 - currentSplit.value}%` }
  } else {
    return { width: `${100 - currentSplit.value}%` }
  }
})
</script>

<style scoped src="./GSplitter.styles.css"></style>
