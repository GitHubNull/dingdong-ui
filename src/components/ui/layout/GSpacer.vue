<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'

import type { SpacerProps } from '../types'

const props = withDefaults(defineProps<SpacerProps>(), {
  grow: 1,
  as: 'div'
})

const growValue = computed(() => (Number.isFinite(props.grow) && props.grow >= 0 ? props.grow : 1))
const spacerStyle = computed<CSSProperties>(() => ({ flex: `${growValue.value} 1 0%` }))
</script>

<template>
  <component :is="as" class="g-spacer" :style="spacerStyle" aria-hidden="true" />
</template>

<style scoped>
.g-spacer {
  min-width: 0;
  min-height: 0;
}
</style>