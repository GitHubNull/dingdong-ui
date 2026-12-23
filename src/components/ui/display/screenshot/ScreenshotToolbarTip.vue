<script setup lang="ts">
import GTooltip from '../../feedback/GTooltip.vue'

withDefaults(defineProps<{
  content: string
  placement?: 'top' | 'bottom'
  disabled?: boolean
}>(), {
  placement: 'bottom',
  disabled: false
})
</script>

<template>
  <GTooltip
    class="g-screenshot-annotator__tip"
    :content="content"
    :placement="placement"
    :disabled="disabled"
    :delay="180"
    :hide-delay="0"
    :font-size="12"
    :transition-duration="120"
  >
    <slot></slot>
  </GTooltip>
</template>
