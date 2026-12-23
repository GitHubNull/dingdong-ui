<template>
  <div ref="rootRef" class="gce-context-menu" :style="menuStyle" @contextmenu.prevent>
    <CodeEditorMenuList
      :items="items"
      :depth="1"
      :open-direction="openDirection"
      :context="context"
      :api="api"
      :close-menu="close"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CodeEditorMenuList from './CodeEditorMenuList.vue'
import type { CodeEditorMenuApi, CodeEditorMenuContext, CodeEditorMenuItem } from '../../types/form'

const props = defineProps<{
  x: number
  y: number
  items: CodeEditorMenuItem[]
  context: CodeEditorMenuContext
  api: CodeEditorMenuApi
}>()

const emit = defineEmits<{ close: [] }>()
const rootRef = ref<HTMLElement>()

const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800

const clampedLeft = computed(() => Math.max(4, Math.min(props.x, viewportWidth - 200)))

const menuStyle = computed(() => ({
  left: `${clampedLeft.value}px`,
  top: `${Math.max(4, Math.min(props.y, viewportHeight - 310))}px`
}))

const openDirection = computed<'right' | 'left'>(() => (clampedLeft.value + 390 > viewportWidth ? 'left' : 'right'))

function close(): void {
  emit('close')
}

function onPointerDown(event: PointerEvent): void {
  if (!rootRef.value) return
  const target = event.target
  if (!(target instanceof Node) || !rootRef.value.contains(target)) close()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onPointerDown, true)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.gce-context-menu {
  position: fixed;
  z-index: 50;
}
</style>
