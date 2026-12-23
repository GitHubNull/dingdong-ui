import { computed, ref, shallowRef, type ComputedRef, type Ref } from 'vue'
import { buildDragShape, distance, elbowPoints, hitTestShape, nextCounterValue, nextShapeId, normalizeRect } from './annotationGeometry'
import {
  hitSelectionHandle, hitShapeAt, moveArrowEndpoint, resizeShapeWithHandle, selectionGeometry, translateShape,
  type BoxHandle
} from './annotationEditing'
import {
  snapCtxFrom, snapPoint, snapResizePoint, snapShape,
  type SnapGuideRef, type SnapLine
} from './annotationSnapping'
import {
  type ScreenshotPoint, type ScreenshotShape, type ScreenshotStyleOptions,
  type ScreenshotTextAlign, type ScreenshotTool
} from './annotationTypes'

export interface EditingText {
  id: string | null
  x: number
  y: number
  text: string
  fontSize: number
  color: string
  bold: boolean
  align: ScreenshotTextAlign
  bgColor: string
}

export interface EditingCounter {
  id: string
  x: number
  y: number
  radius: number
  value: number
}

type SelectDrag =
  | { kind: 'move'; shape: ScreenshotShape; press: ScreenshotPoint; client: { x: number; y: number } }
  | { kind: 'box'; shape: ScreenshotShape; handle: BoxHandle; origBox: ReturnType<typeof selectionGeometry>['box']; press: ScreenshotPoint; client: { x: number; y: number } }
  | { kind: 'vertex'; shape: Extract<ScreenshotShape, { type: 'arrow' }>; which: 'start' | 'end'; press: ScreenshotPoint; client: { x: number; y: number } }

export interface InteractionOptions {
  tool: Ref<ScreenshotTool>
  styleOptions: ScreenshotStyleOptions
  displayShapes: ComputedRef<ScreenshotShape[]>
  hasBase: Ref<boolean>
  displayCanvas: Ref<HTMLCanvasElement | null>
  imgWidth: Ref<number>
  imgHeight: Ref<number>
  watermarkOpen: Ref<boolean>
  commitShapes: (next: ScreenshotShape[]) => void
  redraw: () => void
  undo: () => void
  redo: () => void
  snapEnabled?: Ref<boolean>
  viewScale?: Ref<number>
  guides?: Ref<SnapGuideRef[]>
  setSnapLines?: (lines: SnapLine[]) => void
}

type DragTool = 'rect' | 'ellipse' | 'mosaic' | 'blackout' | 'magnifier'

export function useAnnotationInteraction(opts: InteractionOptions) {
  const draftShape = shallowRef<ScreenshotShape | null>(null)
  const editing = ref<EditingText | null>(null)
  const editingCounter = ref<EditingCounter | null>(null)
  const liveEraseShapes = ref<ScreenshotShape[] | null>(null)
  const liveEditShapes = ref<ScreenshotShape[] | null>(null)
  const selectedId = ref<string | null>(null)

  let activeDrag: 'brush' | 'highlighter' | 'arrow' | DragTool | null = null
  let dragStart: ScreenshotPoint | null = null
  let brushPoints: ScreenshotPoint[] = []
  let eraserActive = false
  let eraserDirty = false
  let lastPointerDownAt = 0
  let lastDownClient = { x: 0, y: 0 }
  let selectDrag: SelectDrag | null = null
  let selectDirty = false

  const selectedShape = computed<ScreenshotShape | null>(() => {
    if (!selectedId.value) return null
    return opts.displayShapes.value.find((s) => s.id === selectedId.value) ?? null
  })

  function makeArrow(points: ScreenshotPoint[], lineStyle: 'straight' | 'curve' | 'polyline', id = nextShapeId('arrow')): Extract<ScreenshotShape, { type: 'arrow' }> {
    const startHead = opts.styleOptions.arrowStartHead
    return {
      id, type: 'arrow', points,
      direction: opts.styleOptions.arrowDirection,
      ...(startHead ? { startHead } : {}),
      head: opts.styleOptions.arrowHead,
      lineStyle,
      color: opts.styleOptions.color,
      lineWidth: opts.styleOptions.lineWidth
    }
  }

  const activeDraft = computed(() => draftShape.value)

  const cursorStyle = computed(() => {
    const map: Record<ScreenshotTool, string> = {
      select: 'default', rect: 'crosshair', ellipse: 'crosshair', arrow: 'crosshair', brush: 'crosshair', highlighter: 'crosshair',
      mosaic: 'crosshair', blackout: 'crosshair', text: 'text', counter: 'pointer', eraser: 'pointer', magnifier: 'crosshair'
    }
    return map[opts.tool.value]
  })

  const editorPosition = computed(() => {
    const ed = editing.value
    if (!ed || !opts.imgWidth.value || !opts.imgHeight.value) return {}
    return { left: `${(ed.x / opts.imgWidth.value) * 100}%`, top: `${(ed.y / opts.imgHeight.value) * 100}%` }
  })

  const counterEditorPosition = computed(() => {
    const ed = editingCounter.value
    if (!ed || !opts.imgWidth.value || !opts.imgHeight.value) return {}
    return { left: `${(ed.x / opts.imgWidth.value) * 100}%`, top: `${(ed.y / opts.imgHeight.value) * 100}%` }
  })

  function clearTransient() {
    activeDrag = null
    dragStart = null
    eraserActive = false
    liveEraseShapes.value = null
    liveEditShapes.value = null
    draftShape.value = null
    editing.value = null
    editingCounter.value = null
    selectDrag = null
    selectDirty = false
    setSnap([])
  }

  const snapCtx = (excludeId: string | null, altKey: boolean) => snapCtxFrom(opts, excludeId, altKey)
  const setSnap = (lines: SnapLine[]) => opts.setSnapLines?.(lines)

  function freehandShape(tool: 'brush' | 'highlighter', points: ScreenshotPoint[], id = nextShapeId(tool)): ScreenshotShape {
    return tool === 'highlighter'
      ? { id, type: 'highlighter', points, color: opts.styleOptions.highlighterColor, lineWidth: opts.styleOptions.highlighterWidth }
      : { id, type: 'brush', points, color: opts.styleOptions.color, lineWidth: opts.styleOptions.brushWidth }
  }

  function clearSelection() {
    selectedId.value = null
    selectDrag = null
    selectDirty = false
  }

  function pruneSelection() {
    if (selectedId.value && !opts.displayShapes.value.some((s) => s.id === selectedId.value)) {
      selectedId.value = null
    }
  }

  function openCounterEditor(counter: Extract<ScreenshotShape, { type: 'counter' }>) {
    editingCounter.value = { id: counter.id, x: counter.x, y: counter.y, radius: counter.radius, value: counter.value }
  }

  function confirmCounter(value: number) {
    const ed = editingCounter.value
    editingCounter.value = null
    if (!ed) return
    const val = Math.max(1, Math.round(Number.isFinite(value) ? value : ed.value))
    if (val === ed.value) { opts.redraw(); return }
    const list = opts.displayShapes.value
    opts.commitShapes(list.map((s) => (s.id === ed.id && s.type === 'counter' ? { ...s, value: val } : s)))
  }

  function arrowPoints(style: 'straight' | 'curve' | 'polyline', start: ScreenshotPoint, end: ScreenshotPoint): ScreenshotPoint[] {
    return style === 'polyline' ? elbowPoints(start, end) : [start, end]
  }

  function toImagePoint(e: MouseEvent): ScreenshotPoint {
    const c = opts.displayCanvas.value
    if (!c) return { x: 0, y: 0 }
    const rect = c.getBoundingClientRect()
    const rw = rect.width || c.width || opts.imgWidth.value || 1
    const rh = rect.height || c.height || opts.imgHeight.value || 1
    return {
      x: (e.clientX - rect.left) * (c.width / rw),
      y: (e.clientY - rect.top) * (c.height / rh)
    }
  }

  function findTextAt(p: ScreenshotPoint): Extract<ScreenshotShape, { type: 'text' }> | null {
    const list = opts.displayShapes.value
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i]
      if (s.type === 'text' && hitTestShape(s, p)) return s
    }
    return null
  }

  function openTextEditor(existing: Extract<ScreenshotShape, { type: 'text' }> | null, point?: ScreenshotPoint) {
    if (existing) editing.value = { ...existing }
    else if (point) {
      editing.value = {
        id: null, x: point.x, y: point.y, text: '',
        fontSize: opts.styleOptions.fontSize, color: opts.styleOptions.color, bold: opts.styleOptions.bold,
        align: opts.styleOptions.align, bgColor: opts.styleOptions.bgColor
      }
    }
  }

  function confirmText(value: string) {
    const ed = editing.value
    editing.value = null
    if (!ed) return
    const text = value.replace(/\s+$/, '')
    if (!text.trim()) return
    const shape: Extract<ScreenshotShape, { type: 'text' }> = {
      id: ed.id ?? nextShapeId('text'), type: 'text', x: ed.x, y: ed.y, text,
      fontSize: ed.fontSize, color: ed.color, bold: ed.bold, align: ed.align, bgColor: ed.bgColor
    }
    const list = opts.displayShapes.value
    if (ed.id) opts.commitShapes(list.map((s) => (s.id === ed.id ? shape : s)))
    else opts.commitShapes([...list, shape])
  }

  function eraseAt(p: ScreenshotPoint, liveList: Ref<ScreenshotShape[] | null>) {
    const current = liveList.value ?? opts.displayShapes.value
    const kept = current.filter((s) => !hitTestShape(s, p))
    if (kept.length !== current.length) {
      eraserDirty = true
      liveList.value = kept
      opts.redraw()
    }
  }


  function onPointerDown(e: PointerEvent, rootEl?: HTMLElement | null) {
    lastPointerDownAt = Date.now()
    lastDownClient = { x: e.clientX, y: e.clientY }
    if (!opts.hasBase.value || editing.value || editingCounter.value) return
    setSnap([])
    try { rootEl?.focus({ preventScroll: true }) } catch { rootEl?.focus() }
    const p = toImagePoint(e)
    const list = opts.displayShapes.value
    switch (opts.tool.value) {
      case 'select': {
        const current = selectedShape.value
        if (current) {
          const handle = hitSelectionHandle(current, p)
          if (handle && current.type === 'arrow' && handle.kind === 'vertex') {
            selectDrag = { kind: 'vertex', shape: current, which: handle.id === 'start' ? 'start' : 'end', press: p, client: { x: e.clientX, y: e.clientY } }
            selectDirty = false
            opts.redraw()
            break
          }
          if (handle && handle.kind === 'box') {
            selectDrag = { kind: 'box', shape: current, handle: handle.id as BoxHandle, origBox: selectionGeometry(current).box, press: p, client: { x: e.clientX, y: e.clientY } }
            selectDirty = false
            opts.redraw()
            break
          }
        }
        const hit = hitShapeAt(list, p)
        if (hit) {
          selectedId.value = hit.id
          selectDrag = { kind: 'move', shape: hit, press: p, client: { x: e.clientX, y: e.clientY } }
          selectDirty = false
        } else if (selectedId.value) {
          selectedId.value = null
        }
        opts.redraw()
        break
      }
      case 'text':
        openTextEditor(findTextAt(p), p)
        break
      case 'counter':
        opts.commitShapes([...list, {
          id: nextShapeId('counter'), type: 'counter', x: p.x, y: p.y,
          value: nextCounterValue(list), radius: 14,
          color: opts.styleOptions.counterColor, bgColor: opts.styleOptions.counterBgColor
        }])
        break
      case 'eraser':
        eraserActive = true
        eraserDirty = false
        liveEraseShapes.value = list.map((s) => ({ ...s }))
        eraseAt(p, liveEraseShapes)
        break
      case 'brush':
      case 'highlighter':
        activeDrag = opts.tool.value
        dragStart = p
        brushPoints = [p]
        draftShape.value = freehandShape(activeDrag, [p])
        opts.redraw()
        break
      case 'arrow':
        activeDrag = 'arrow'
        dragStart = p
        draftShape.value = makeArrow(arrowPoints(opts.styleOptions.lineStyle, p, p), opts.styleOptions.lineStyle)
        opts.redraw()
        break
      default:
        activeDrag = opts.tool.value as DragTool
        dragStart = p
        draftShape.value = buildDragShape(activeDrag as DragTool, p, p, opts.styleOptions)
        opts.redraw()
        break
    }
  }

  function onPointerMove(e: PointerEvent) {
    const p = toImagePoint(e)
    if (selectDrag) {
      const rect = opts.displayCanvas.value?.getBoundingClientRect()
      const sx = rect && rect.width ? rect.width / (opts.imgWidth.value || 1) : 1
      const sy = rect && rect.height ? rect.height / (opts.imgHeight.value || 1) : 1
      // 手势期间按按下时图像坐标 + 指针 client 位移换算，避免选项栏高度变化引起画布位移误拖
      const dp = { x: selectDrag.press.x + (e.clientX - selectDrag.client.x) / (sx || 1), y: selectDrag.press.y + (e.clientY - selectDrag.client.y) / (sy || 1) }
      if (distance(selectDrag.press, dp) < 1.5) return
      selectDirty = true
      const drag = selectDrag
      const p = dp
      let updated: ScreenshotShape
      if (drag.kind === 'move') {
        const moved = translateShape(drag.shape, p.x - drag.press.x, p.y - drag.press.y)
        const snapped = snapShape(moved, snapCtx(drag.shape.id, e.altKey))
        updated = snapped.shape
        setSnap(snapped.lines)
      } else if (drag.kind === 'box') {
        const sp = snapResizePoint(drag.handle, p, snapCtx(drag.shape.id, e.altKey))
        updated = resizeShapeWithHandle(drag.shape, drag.handle, drag.origBox, sp.point)
        setSnap(sp.lines)
      } else {
        const sp = snapPoint(p, snapCtx(drag.shape.id, e.altKey))
        updated = moveArrowEndpoint(drag.shape, drag.which, sp.point)
        setSnap(sp.lines)
      }
      const list = opts.displayShapes.value
      liveEditShapes.value = list.map((s) => (s.id === updated.id ? updated : s))
      opts.redraw()
      return
    }
    if (eraserActive) {
      eraseAt(p, liveEraseShapes)
      return
    }
    if (!activeDrag || !dragStart) return
    const prevDraft = draftShape.value
    if (activeDrag === 'brush' || activeDrag === 'highlighter') {
      const last = brushPoints[brushPoints.length - 1]
      if (distance(last, p) >= 1.5) brushPoints = [...brushPoints, p]
      draftShape.value = freehandShape(activeDrag, brushPoints, prevDraft?.id)
    } else if (activeDrag === 'arrow') {
      const sp = snapPoint(p, snapCtx(null, e.altKey))
      draftShape.value = makeArrow(arrowPoints(opts.styleOptions.lineStyle, dragStart, sp.point), opts.styleOptions.lineStyle, prevDraft?.id)
      setSnap(sp.lines)
    } else {
      const raw = buildDragShape(activeDrag, dragStart, p, opts.styleOptions, prevDraft?.id)
      const snapped = snapShape(raw, snapCtx(null, e.altKey))
      draftShape.value = snapped.shape
      setSnap(snapped.lines)
    }
    opts.redraw()
  }

  function onPointerUp(e: PointerEvent) {
    const list = opts.displayShapes.value
    setSnap([])
    if (selectDrag) {
      selectDrag = null
      if (selectDirty) {
        const finalList = liveEditShapes.value ?? list
        selectDirty = false
        liveEditShapes.value = null
        opts.commitShapes(finalList)
      } else {
        opts.redraw()
      }
      return
    }
    if (eraserActive) {
      eraserActive = false
      const finalList = liveEraseShapes.value ?? list
      liveEraseShapes.value = null
      if (eraserDirty) opts.commitShapes(finalList)
      else opts.redraw()
      eraserDirty = false
      return
    }
    if (!activeDrag) return
    const kind = activeDrag
    activeDrag = null
    const p = toImagePoint(e)
    const prevDraft = draftShape.value
    draftShape.value = null
    if (kind === 'brush' || kind === 'highlighter') {
      if (brushPoints.length) opts.commitShapes([...list, freehandShape(kind, [...brushPoints], prevDraft?.id)])
      else opts.redraw()
      return
    }
    if (!dragStart) { opts.redraw(); return }
    if (kind === 'arrow') {
      if (distance(dragStart, p) >= 2) {
        const sp = snapPoint(p, snapCtx(null, e.altKey))
        opts.commitShapes([...list, makeArrow(arrowPoints(opts.styleOptions.lineStyle, dragStart, sp.point), opts.styleOptions.lineStyle, prevDraft?.id)])
      } else opts.redraw()
      return
    }
    const r = normalizeRect(dragStart, p)
    if (r.w >= 2 && r.h >= 2) {
      const snapped = snapShape(buildDragShape(kind, dragStart, p, opts.styleOptions, prevDraft?.id), snapCtx(null, e.altKey))
      opts.commitShapes([...list, snapped.shape])
    } else opts.redraw()
  }

  /** 兼容直接派发 click 的调用方；已由 pointerdown 处理过的同位置点击自动去重 */
  function onClick(e: MouseEvent) {
    if (!opts.hasBase.value || editing.value) return
    const duplicate = Date.now() - lastPointerDownAt < 600 &&
      Math.hypot(e.clientX - lastDownClient.x, e.clientY - lastDownClient.y) < 4
    if (duplicate) return
    const p = toImagePoint(e)
    const t = opts.tool.value
    if (t === 'counter') {
      opts.commitShapes([...opts.displayShapes.value, {
        id: nextShapeId('counter'), type: 'counter', x: p.x, y: p.y,
        value: nextCounterValue(opts.displayShapes.value), radius: 14,
        color: opts.styleOptions.counterColor, bgColor: opts.styleOptions.counterBgColor
      }])
    } else if (t === 'text') {
      openTextEditor(findTextAt(p), p)
    }
  }

  function onDblClick(e: MouseEvent) {
    if (editing.value || editingCounter.value || !opts.hasBase.value) return
    const p = toImagePoint(e)
    const hit = findTextAt(p)
    if (hit) {
      if (opts.tool.value === 'select') selectedId.value = hit.id
      openTextEditor(hit)
      return
    }
    if (opts.tool.value === 'select') {
      const shape = hitShapeAt(opts.displayShapes.value, p)
      if (shape && shape.type === 'counter') {
        selectedId.value = shape.id
        openCounterEditor(shape)
        opts.redraw()
      }
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    const mod = e.ctrlKey || e.metaKey
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      if (e.shiftKey) opts.redo()
      else opts.undo()
    } else if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault()
      opts.redo()
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId.value) {
      const list = opts.displayShapes.value
      const kept = list.filter((s) => s.id !== selectedId.value)
      if (kept.length !== list.length) {
        e.preventDefault()
        selectedId.value = null
        opts.commitShapes(kept)
      }
    } else if (e.key === 'Escape') {
      if (selectedId.value) {
        clearSelection()
        opts.redraw()
      } else if (opts.watermarkOpen.value) {
        opts.watermarkOpen.value = false
      }
    }
  }

  function selectTool(next: ScreenshotTool) {
    opts.tool.value = next
    activeDrag = null
    draftShape.value = null
    setSnap([])
    if (next !== 'select') clearSelection()
    opts.redraw()
  }

  return {
    draftShape, editing, editingCounter, selectedId, selectedShape, liveEditShapes,
    activeDraft, cursorStyle, editorPosition, counterEditorPosition,
    liveEraseShapes, clearSelection, pruneSelection, clearTransient, confirmText, confirmCounter,
    onPointerDown, onPointerMove, onPointerUp, onClick, onDblClick, onKeyDown, selectTool
  }
}
