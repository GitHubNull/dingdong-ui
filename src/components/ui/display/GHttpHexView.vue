<template>
  <div
    ref="containerRef"
    class="g-http-view g-http-hex-view"
    data-testid="g-http-hex-view"
  >
    <GVirtualScroller
      v-if="virtualized"
      ref="scrollerRef"
      :items="rows"
      :item-size="lineHeight"
      class="g-http-view__scroller"
    >
      <template #item="{ item }">
        <div class="g-http-view__row g-http-hex-view__row" :data-offset="item.offset">
          <span class="g-http-hex-view__offset">{{ item.offset }}</span>
          <span class="g-http-hex-view__hex"><template v-for="(b, bi) in item.hex" :key="bi"><span class="g-http-hex-view__byte">{{ b }}</span><span v-if="bi === 7" class="g-http-hex-view__gap" /></template></span>
          <span class="g-http-hex-view__ascii">{{ item.ascii }}</span>
        </div>
      </template>
    </GVirtualScroller>
    <div v-else ref="plainRef" class="g-http-view__plain">
      <div class="g-http-view__rows">
        <div v-for="row in rows" :key="row.offset" class="g-http-view__row g-http-hex-view__row" :data-offset="row.offset">
          <span class="g-http-hex-view__offset">{{ row.offset }}</span>
          <span class="g-http-hex-view__hex"><template v-for="(b, bi) in row.hex" :key="bi"><span class="g-http-hex-view__byte">{{ b }}</span><span v-if="bi === 7" class="g-http-hex-view__gap" /></template></span>
          <span class="g-http-hex-view__ascii">{{ row.ascii }}</span>
        </div>
        <!-- 数据不足时填充剩余空间 -->
        <div class="g-http-view__filler" data-testid="g-http-view-filler">
          <span class="g-http-view__filler-body" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import GVirtualScroller from './GVirtualScroller.vue'
import { buildHexDump } from './httpUtils/httpHexDump'
import { HTTP_LINE_HEIGHT, HTTP_VIRTUAL_THRESHOLD } from './httpUtils/httpViewStyle'

interface Props {
  content: string | Uint8Array
  lineHeight?: number
  virtualThreshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  lineHeight: HTTP_LINE_HEIGHT,
  virtualThreshold: HTTP_VIRTUAL_THRESHOLD
})

const scrollerRef = ref<InstanceType<typeof GVirtualScroller>>()
const rows = computed(() => buildHexDump(props.content))
const virtualized = computed(() => rows.value.length > props.virtualThreshold)

function scrollToRow(index: number): void {
  if (virtualized.value) scrollerRef.value?.scrollToIndex(index)
}

defineExpose({ scrollToRow })
</script>

<style scoped src="./GHttpView.styles.css"></style>
