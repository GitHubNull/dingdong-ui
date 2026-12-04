<script setup lang="ts">
import { computed } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { CSSProperties } from 'vue'

import type { PageLayoutProps, PageStackBelow } from '../types'
import { normalizeCssLength } from './layoutUtils'

const props = withDefaults(defineProps<PageLayoutProps>(), {
  asideWidth: '240px',
  asidePosition: 'left',
  stackBelow: 'md'
})

const { densityStyle } = useDensity(() => props.density, 'container', 'g-page-layout')

const STACK_CLASS: Record<Exclude<PageStackBelow, 'never'>, string> = {
  sm: 'g-page-layout--stack-sm',
  md: 'g-page-layout--stack-md',
  lg: 'g-page-layout--stack-lg'
}

const rootClasses = computed(() => [
  'g-page-layout',
  props.asidePosition === 'right'
    ? 'g-page-layout--aside-right'
    : 'g-page-layout--aside-left',
  props.stackBelow === 'never'
    ? undefined
    : STACK_CLASS[props.stackBelow] ?? STACK_CLASS.md
])

const rootStyle = computed<CSSProperties>(() => ({
  '--g-page-layout-aside-width': normalizeCssLength(props.asideWidth, '240px')
}) as unknown as CSSProperties)
</script>

<template>
  <div :class="rootClasses" :style="[densityStyle, rootStyle]">
    <header v-if="$slots.header" class="g-page-layout__header">
      <slot name="header" />
    </header>
    <div class="g-page-layout__middle">
      <aside v-if="$slots.aside" class="g-page-layout__aside">
        <slot name="aside" />
      </aside>
      <main class="g-page-layout__main">
        <slot />
      </main>
    </div>
    <footer v-if="$slots.footer" class="g-page-layout__footer">
      <slot name="footer" />
    </footer>
  </div>
</template>

<style scoped>
.g-page-layout {
  display: flex;
  gap: var(--g-page-layout-density-gap, 0);
  flex-direction: column;
  min-width: 0;
  min-height: 100%;
}

.g-page-layout__header,
.g-page-layout__footer {
  flex: 0 0 auto;
}

.g-page-layout__middle {
  display: flex;
  gap: var(--g-page-layout-density-gap, 0);
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.g-page-layout__aside {
  flex: 0 0 var(--g-page-layout-aside-width, 240px);
  width: var(--g-page-layout-aside-width, 240px);
  min-width: 0;
}

.g-page-layout__main {
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
}

.g-page-layout--aside-right .g-page-layout__aside {
  order: 1;
}

@media (max-width: 640px) {
  .g-page-layout--stack-sm .g-page-layout__middle {
    flex-direction: column;
  }

  .g-page-layout--stack-sm .g-page-layout__aside {
    order: 0;
    flex-basis: auto;
    width: 100%;
  }

  .g-page-layout--stack-sm .g-page-layout__main {
    flex: 1 1 auto;
  }
}

@media (max-width: 768px) {
  .g-page-layout--stack-md .g-page-layout__middle {
    flex-direction: column;
  }

  .g-page-layout--stack-md .g-page-layout__aside {
    order: 0;
    flex-basis: auto;
    width: 100%;
  }

  .g-page-layout--stack-md .g-page-layout__main {
    flex: 1 1 auto;
  }
}

@media (max-width: 1024px) {
  .g-page-layout--stack-lg .g-page-layout__middle {
    flex-direction: column;
  }

  .g-page-layout--stack-lg .g-page-layout__aside {
    order: 0;
    flex-basis: auto;
    width: 100%;
  }

  .g-page-layout--stack-lg .g-page-layout__main {
    flex: 1 1 auto;
  }
}
</style>