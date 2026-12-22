<template>
  <div class="g-radial-ring pointer-events-none absolute inset-0">
    <svg
      class="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      :viewBox="`0 0 ${diameter} ${diameter}`"
      :width="diameter"
      :height="diameter"
    >
      <path
        v-for="sector in sectors"
        :key="sector.key"
        :d="sector.d"
        :class="sectorClasses(sector.index)"
        class="g-radial-sector pointer-events-auto outline-none transition-colors duration-150"
        fill-rule="evenodd"
        :tabindex="focusIndex === sector.index ? 0 : -1"
        stroke-width="2"
        :data-radial-sector="`${level}-${sector.index}`"
        :data-level="level"
        :data-index="sector.index"
        role="menuitem"
        :aria-label="sector.item.label"
        :aria-disabled="sector.isDisabled || undefined"
        :aria-haspopup="sector.hasChildren ? 'menu' : undefined"
        :aria-expanded="sector.hasChildren && activeIndex === sector.index ? 'true' : undefined"
        @click="emit('select', sector.index)"
        @mouseenter="emit('hover', sector.index)"
      ></path>
    </svg>

    <span
      v-for="sector in sectors"
      :key="`icon-${sector.key}`"
      class="g-radial-sector__icon pointer-events-none absolute"
      :style="{ left: `${sector.x}px`, top: `${sector.y}px`, transform: 'translate(-50%, -50%)' }"
      aria-hidden="true"
    >
      <slot
        name="item"
        :item="sector.item"
        :level="level"
        :index="sector.index"
        :active="activeIndex === sector.index"
        :disabled="sector.isDisabled"
      >
        <component
          :is="sector.icon"
          v-if="sector.icon"
          size="20"
          :class="sector.isDisabled ? 'text-gray-300' : 'text-gray-700'"
        />
      </slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, toRaw } from 'vue'
import type { Component } from 'vue'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import { fullRingPath, sectorAngles, sectorIconPoint, sectorPath } from './radialMenuGeometry'
import type { RadialMenuIcon, RadialMenuItem } from '../types'

interface Props {
  items: RadialMenuItem[]
  level: number
  diameter: number
  innerRadius: number
  outerRadius: number
  maxRings: number
  activeIndex?: number | null
  hoverIndex?: number | null
  focusIndex?: number | null
}

const props = withDefaults(defineProps<Props>(), {
  activeIndex: null,
  hoverIndex: null,
  focusIndex: null
})

const emit = defineEmits<{
  hover: [index: number]
  select: [index: number]
}>()

interface SectorEntry {
  key: string
  index: number
  item: RadialMenuItem
  d: string
  x: number
  y: number
  icon: Component | null
  isDisabled: boolean
  hasChildren: boolean
}

const sectors = computed<SectorEntry[]>(() => {
  const count = props.items.length
  if (count === 0) return []
  const cx = props.diameter / 2
  const cy = cx
  const angles = sectorAngles(count)
  return props.items.map((item, index) => {
    const angle = angles[index]
    const point = sectorIconPoint(cx, cy, props.innerRadius, props.outerRadius, angle.center)
    return {
      key: item.id ?? `${props.level}-${index}`,
      index,
      item,
      d: count === 1
        ? fullRingPath(cx, cy, props.innerRadius, props.outerRadius)
        : sectorPath(cx, cy, props.innerRadius, props.outerRadius, angle.start, angle.end),
      x: point.x,
      y: point.y,
      icon: resolveIcon(item.icon),
      isDisabled: !!item.disabled,
      hasChildren: !!item.children?.length && props.level < props.maxRings
    }
  })
})

function resolveIcon(icon?: RadialMenuIcon): Component | null {
  if (!icon) return null
  if (typeof icon === 'string') return resolveFasIcon(icon)
  return markRaw(toRaw(icon))
}

function sectorClasses(index: number): string {
  const entry = sectors.value[index]
  if (!entry) return ''
  if (entry.isDisabled) return 'fill-gray-50 stroke-white cursor-not-allowed'
  if (props.focusIndex === index) return 'fill-gray-200 stroke-white cursor-pointer'
  const classes = ['fill-gray-100', 'stroke-white', 'cursor-pointer']
  if (props.hoverIndex === index) {
    classes.push('fill-gray-200')
  } else if (props.activeIndex === index) {
    classes.push('fill-primary-100')
  }
  return classes.join(' ')
}
</script>

<style scoped>
.g-radial-ring {
  animation: radial-ring-in 160ms ease-out;
}

/* 键盘聚焦才显示主色描边；鼠标展开后的自动聚焦保持参考图的灰阶外观 */
.g-radial-sector:focus-visible {
  stroke: rgb(var(--c-blue-500, 59 130 246));
  stroke-width: 3px;
}

@keyframes radial-ring-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>