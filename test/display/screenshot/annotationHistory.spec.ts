// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  canRedoHistory, canUndoHistory, cloneShapes, createHistory, pushHistory, redoHistory, undoHistory
} from '@/components/ui/display/screenshot/annotationHistory'
import type { ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function rectShape(id: string, x = 0): ScreenshotShape {
  return { id, type: 'rect', x, y: 10, w: 40, h: 20, color: 'red', lineWidth: 2 }
}

describe('annotationHistory', () => {
  it('创建空历史，初始不可撤销不可重做', () => {
    const h = createHistory()
    expect(h.present).toEqual([])
    expect(canUndoHistory(h)).toBe(false)
    expect(canRedoHistory(h)).toBe(false)
  })

  it('提交、撤销、重做与 future 截断正确', () => {
    let h = createHistory()
    h = pushHistory(h, [rectShape('a')], 50)
    h = pushHistory(h, [rectShape('a'), rectShape('b')], 50)
    expect(h.present.map((s) => s.id)).toEqual(['a', 'b'])
    expect(canUndoHistory(h)).toBe(true)
    h = undoHistory(h)
    expect(h.present.map((s) => s.id)).toEqual(['a'])
    expect(canRedoHistory(h)).toBe(true)
    h = redoHistory(h)
    expect(h.present.map((s) => s.id)).toEqual(['a', 'b'])

    h = undoHistory(h)
    h = pushHistory(h, [rectShape('c')], 50)
    expect(canRedoHistory(h)).toBe(false)
    expect(redoHistory(h)).toBe(h)
    expect(undoHistory(createHistory())).toBeDefined()
  })

  it('maxHistory 截断最老记录', () => {
    let h = createHistory()
    for (let i = 0; i < 10; i++) h = pushHistory(h, [rectShape(`s${i}`)], 3)
    expect(h.past).toHaveLength(3)
    // 只能撤销 3 次回到 [s6]
    for (let i = 0; i < 3; i++) h = undoHistory(h)
    expect(h.present[0]?.id).toBe('s6')
    expect(canUndoHistory(h)).toBe(false)
  })

  it('深拷贝隔离引用，外部修改不影响快照', () => {
    const arrow: ScreenshotShape = {
      id: 'a1', type: 'arrow', points: [{ x: 1, y: 2 }, { x: 30, y: 40 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'blue', lineWidth: 2
    }
    const src: ScreenshotShape[] = [arrow]
    const copy = cloneShapes(src)
    copy[0].type === 'arrow' && (copy[0].points[0].x = 999)
    expect(arrow.points[0].x).toBe(1)

    let h = pushHistory(createHistory(), src, 50)
    src.push(rectShape('extra'))
    arrow.points[1].y = 777
    expect(h.present).toHaveLength(1)
    expect((h.present[0] as typeof arrow).points[1].y).toBe(40)

    const prevPresent = h.present
    h = pushHistory(h, [...h.present, rectShape('next')], 50)
    h = undoHistory(h)
    expect(h.present).toEqual(prevPresent)
    expect(h.present).not.toBe(prevPresent)
  })
})
