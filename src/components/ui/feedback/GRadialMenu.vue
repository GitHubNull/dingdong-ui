<template>
  <div
    ref="triggerRef"
    v-bind="$attrs"
    class="g-radial-menu inline-block"
    :style="densityStyle"
    tabindex="-1"
    @contextmenu="onTriggerContextMenu"
  >
    <slot></slot>
  </div>

  <Teleport to="body">
    <div v-if="innerVisible" class="g-radial-menu__anchor fixed" :style="anchorStyle">
      <div class="g-radial-menu__fit absolute" :style="fitStyle">
        <div
          ref="panelRef"
          class="g-radial-menu__panel relative h-full w-full rounded-full bg-white shadow-[0_12px_40px_rgba(0,0,0,0.18)] outline-none"
          role="menu"
          :aria-label="t('ui.radialMenu.menu')"
          tabindex="-1"
          @keydown="handlePanelKeydown"
          @mouseleave="handlePanelLeave"
          @contextmenu.prevent
        >
          <RadialMenuRing
            v-for="ring in rings"
            :key="ring.level"
            :items="ring.items"
            :level="ring.level"
            :diameter="diameter"
            :inner-radius="ring.inner"
            :outer-radius="ring.outer"
            :max-rings="maxRings"
            :active-index="ring.activeIndex"
            :hover-index="hover && hover.level === ring.level ? hover.index : null"
            :focus-index="focusState && focusState.level === ring.level ? focusState.index : null"
            @hover="handleRingHover(ring.level, $event)"
            @select="handleSectorSelect(ring.level, $event)"
          >
            <template v-if="$slots.item" #item="scope">
              <slot name="item" v-bind="scope" />
            </template>
          </RadialMenuRing>

          <button
            ref="hubRef"
            type="button"
            class="g-radial-menu__hub absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white px-2 outline-none"
            :class="hubItem?.disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
            :style="{ width: `${hubRadius * 2}px`, height: `${hubRadius * 2}px` }"
            :aria-label="hubAriaLabel"
            :aria-disabled="hubItem?.disabled || undefined"
            @click="handleHubClick"
            @mouseenter="handleHubEnter"
            @mouseleave="handleHubLeave"
            @focus="handleHubFocus"
            @blur="handleHubBlur"
          >
            <slot
              name="center"
              :item="activeEntry?.item ?? null"
              :label="centerText"
              :level="visibleRingCount"
              :hubItem="hubItem ?? null"
            >
              <span
                v-if="centerText"
                class="g-radial-menu__hub-label truncate text-xs font-medium text-gray-700"
              >{{ centerText }}</span>
              <component
                :is="hubIcon"
                v-else-if="hubIcon"
                size="20"
                class="g-radial-menu__hub-icon"
                :class="hubItem?.disabled ? 'text-gray-300' : 'text-gray-700'"
                aria-hidden="true"
              />
              <span
                v-else
                class="g-radial-menu__hub-dot h-2 w-2 rounded-full bg-gray-400"
                aria-hidden="true"
              ></span>
            </slot>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import RadialMenuRing from './RadialMenuRing.vue'
import { useRadialMenuState, type RadialMenuProps, type RadialMenuEmit } from './radialMenuState'

const props = withDefaults(defineProps<RadialMenuProps>(), {
  visible: undefined,
  maxRings: 5,
  closeOnSelect: true,
  zIndex: 2600,
  disabled: false
})
const emit = defineEmits<RadialMenuEmit>()
defineOptions({ inheritAttrs: false })
const {
  t, densityStyle, hubRadius, triggerRef, panelRef, hubRef, innerVisible, anchorStyle, fitStyle, rings,
  diameter, maxRings, hover, focusState, hubAriaLabel, activeEntry, centerText,
  visibleRingCount, hubIcon, handlePanelKeydown, handlePanelLeave, handleRingHover,
  handleSectorSelect, handleHubClick, handleHubEnter, handleHubLeave, handleHubFocus,
  handleHubBlur, handleTriggerContextMenu, open, close
} = useRadialMenuState(props, emit)

function onTriggerContextMenu(event: MouseEvent): void {
  if (props.disabled) return
  event.preventDefault()
  handleTriggerContextMenu(event)
}
defineExpose({ open, close })
</script>

<style scoped>
.g-radial-menu__panel {
  animation: radial-pop-in 150ms ease-out;
}
.g-radial-menu__hub {
  box-sizing: border-box;
  padding-inline: var(--g-radial-menu-density-px, 8px);
}

@keyframes radial-pop-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
