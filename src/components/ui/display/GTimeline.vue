<template>
  <ol :class="rootClasses" :style="densityStyle" :data-density="density">
    <li
      v-for="(item, index) in value ?? []"
      :key="String(getItemKey(item, index, dataKey))"
      class="g-timeline__item"
      :class="[
        `g-timeline__item--${alignFor(index)}`,
        { 'g-timeline__item--first': index === 0, 'g-timeline__item--last': index === (value?.length ?? 0) - 1 }
      ]"
    >
      <div class="g-timeline__opposite">
        <slot name="opposite" :item="item" :index="index" />
      </div>
      <div class="g-timeline__separator">
        <div class="g-timeline__marker">
          <slot name="marker" :item="item" :index="index">
            <span class="g-timeline__marker-dot" />
          </slot>
        </div>
      </div>
      <div class="g-timeline__content">
        <slot name="content" :item="item" :index="index">
          {{ defaultText(item) }}
        </slot>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TimelineProps } from '../types'
import type { ContainerDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'
import { getItemKey } from './listUtils'
import { resolveTimelineAlign, type ResolvedTimelineAlign } from './timelineUtils'

const props = withDefaults(defineProps<TimelineProps & { density?: ContainerDensity }>(), {
  value: () => [],
  align: 'left',
  layout: 'vertical',
  dataKey: undefined
})

const { density, densityStyle } = useDensity(() => props.density, 'container', 'g-timeline')

const rootClasses = computed(() => [
  'g-timeline',
  `g-timeline--${props.layout}`,
  `g-timeline--align-${props.align}`
])

function alignFor(index: number): ResolvedTimelineAlign {
  return resolveTimelineAlign(props.layout, props.align, index)
}

function defaultText(item: any): string {
  if (item === undefined || item === null) return ''
  return typeof item === 'object' ? String(item.label ?? '') : String(item)
}
</script>

<style scoped src="./GTimeline.styles.css"></style>
