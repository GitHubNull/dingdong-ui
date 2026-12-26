import { computed, ref, watch, type Ref } from 'vue'
import {
  angularDeltaDeg,
  candidateIndex,
  nearestEnabledIndex,
  pointerAngleDeg,
  rotationForIndex
} from './modeDialGeometry'

export interface ModeDialRotationContext {
  discRef: Ref<HTMLElement | undefined>
  getCount: () => number
  getRotatable: () => boolean
  getDisabled: () => boolean
  getDisabledIndexes: () => ReadonlySet<number>
  getModelValueIndex: () => number
  commit: (index: number) => void
}

export function useModeDialRotation(ctx: ModeDialRotationContext) {
  const rotation = ref(0)
  const dragging = ref(false)
  let startPointerAngle = 0
  let startRotation = 0
  let lastWheelAt = 0

  const settledIndex = computed(() => {
    const count = ctx.getCount()
    if (count <= 0) return -1
    return nearestEnabledIndex(rotation.value, count, ctx.getDisabledIndexes())
  })

  function syncToModel(): void {
    const index = ctx.getModelValueIndex()
    if (index >= 0) rotation.value = rotationForIndex(index, ctx.getCount())
  }

  function settle(nextRotation: number): void {
    const count = ctx.getCount()
    if (count <= 0) return
    const index = nearestEnabledIndex(nextRotation, count, ctx.getDisabledIndexes())
    rotation.value = rotationForIndex(index, count)
    if (index >= 0) ctx.commit(index)
  }

  /** 按选择语义步进：direction 1 为下一项，跳过沿途禁用扇区 */
  function rotateByStep(direction: 1 | -1): void {
    const count = ctx.getCount()
    if (count <= 0 || ctx.getDisabled()) return
    const current = candidateIndex(rotation.value, count)
    const disabled = ctx.getDisabledIndexes()
    for (let step = 1; step <= count; step++) {
      const index = (((current + direction * step) % count) + count) % count
      if (!disabled.has(index)) {
        settle(rotationForIndex(index, count))
        return
      }
    }
  }

  function onPointerDown(event: PointerEvent): void {
    if (!ctx.getRotatable() || ctx.getDisabled()) return
    const rect = ctx.discRef.value?.getBoundingClientRect()
    if (!rect) return
    dragging.value = true
    startPointerAngle = pointerAngleDeg(rect.left + rect.width / 2, rect.top + rect.height / 2, event.clientX, event.clientY)
    startRotation = rotation.value
    ctx.discRef.value?.setPointerCapture?.(event.pointerId)
    event.preventDefault()
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragging.value) return
    const rect = ctx.discRef.value?.getBoundingClientRect()
    if (!rect) return
    const angle = pointerAngleDeg(rect.left + rect.width / 2, rect.top + rect.height / 2, event.clientX, event.clientY)
    rotation.value = startRotation + angularDeltaDeg(startPointerAngle, angle)
  }

  function onPointerUp(): void {
    if (!dragging.value) return
    dragging.value = false
    settle(rotation.value)
  }

  function onWheel(event: WheelEvent): void {
    if (!ctx.getRotatable() || ctx.getDisabled() || dragging.value) return
    const now = Date.now()
    if (now - lastWheelAt < 120) return
    lastWheelAt = now
    rotateByStep(event.deltaY > 0 ? 1 : -1)
  }

  function onKeydown(event: KeyboardEvent): void {
    if (ctx.getDisabled()) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      if (ctx.getRotatable()) rotateByStep(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (ctx.getRotatable()) rotateByStep(-1)
    }
  }

  watch(
    () => ctx.getModelValueIndex(),
    () => {
      if (!dragging.value) syncToModel()
    }
  )

  watch(
    () => [ctx.getCount(), ctx.getRotatable()],
    () => syncToModel()
  )

  syncToModel()

  return { rotation, dragging, settledIndex, syncToModel, settle, onPointerDown, onPointerMove, onPointerUp, onWheel, onKeydown }
}
