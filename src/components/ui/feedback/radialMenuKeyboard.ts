import { nextTick, type Ref } from 'vue'
import type { RadialMenuItem } from '../types'

export interface RadialFocus { level: number; index: number }

export function useRadialMenuKeyboard(options: {
  panelRef: Ref<HTMLElement | undefined>
  hubRef: Ref<HTMLButtonElement | undefined>
  hubFocused: Ref<boolean>
  focusState: Ref<RadialFocus | null>
  visibleRingCount: Readonly<Ref<number>>
  itemsAtLevel: (level: number) => RadialMenuItem[]
  requestClose: () => void
  handleHubClick: () => void
  handleSectorSelect: (level: number, index: number, viaKeyboard?: boolean) => void
  goBack: () => void
}) {
  const { panelRef, hubRef, hubFocused, focusState, visibleRingCount } = options

  function focusSector(entry: RadialFocus | null) {
    if (!entry) return
    nextTick(() => {
      const selector = `[data-radial-sector="${entry.level}-${entry.index}"]`
      const element = panelRef.value?.querySelector<SVGPathElement>(selector)
      try { element?.focus() } catch { /* SVG focus is unavailable in some DOM implementations. */ }
    })
  }

  function moveActive(direction: 1 | -1) {
    hubFocused.value = false
    const level = visibleRingCount.value
    const enabled = options.itemsAtLevel(level)
      .map((item, index) => item.disabled ? -1 : index).filter(index => index >= 0)
    if (!enabled.length) return
    const current = focusState.value?.level === level ? enabled.indexOf(focusState.value.index) : -1
    const nextPosition = current === -1
      ? direction === 1 ? 0 : enabled.length - 1
      : (current + direction + enabled.length) % enabled.length
    focusState.value = { level, index: enabled[nextPosition] }
    focusSector(focusState.value)
  }

  function focusHub() {
    hubFocused.value = true
    focusState.value = null
    nextTick(() => {
      try { hubRef.value?.focus() } catch { /* See focusSector. */ }
    })
  }

  function handlePanelKeydown(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      options.requestClose()
      return
    }
    switch (event.key) {
      case 'Escape':
        event.preventDefault()
        options.requestClose()
        return
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        moveActive(1)
        return
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        moveActive(-1)
        return
      case 'Enter':
      case ' ':
        if (event.target === hubRef.value) return
        event.preventDefault()
        if (hubFocused.value) options.handleHubClick()
        else if (focusState.value) {
          options.handleSectorSelect(focusState.value.level, focusState.value.index, true)
        }
        return
      case 'Backspace':
        event.preventDefault()
        options.goBack()
        return
      case 'Home':
        event.preventDefault()
        focusHub()
    }
  }

  return { focusSector, handlePanelKeydown }
}
