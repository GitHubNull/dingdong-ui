// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  SNAP_THRESHOLD_PX, collectSnapTargets, makeSnapOptions, snapBoxTranslation,
  snapPoint, snapResizePoint, snapShape
} from '@/components/ui/display/screenshot/annotationSnapping'
import type { ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const rect = (id: string, x: number, y: number, w: number, h: number): ScreenshotShape => ({
  id, type: 'rect', x, y, w, h, color: 'red', lineWidth: 2
})

describe('annotationSnapping 吸附目标与计算', () => {
  it('collectSnapTargets 汇总画布边缘/中线、参考线与其他对象（排除自身）', () => {
    const t = collectSnapTargets([rect('a', 100, 80, 50, 40), rect('b', 300, 200, 20, 20)], 'b', [{ axis: 'x', pos: 250 }, { axis: 'y', pos: 120 }], 800, 600)
    const xPos = t.x.map((i) => i.pos)
    expect(xPos).toContain(0)
    expect(xPos).toContain(400)
    expect(xPos).toContain(800)
    expect(xPos).toContain(250)
    expect(xPos).toContain(100)
    expect(xPos).toContain(125)
    expect(xPos).toContain(150)
    expect(xPos).not.toContain(300)
    expect(t.x.find((i) => i.pos === 250)?.kind).toBe('guide')
    const yPos = t.y.map((i) => i.pos)
    expect(yPos).toContain(300)
    expect(yPos).toContain(120)
    expect(yPos).toContain(80)
    expect(yPos).toContain(100)
    expect(yPos).not.toContain(200)
  })

  it('makeSnapOptions 在禁用/按住 Alt/无图时返回 null，阈值按缩放换算', () => {
    const base = { shapes: [], excludeId: null, guides: [], imgWidth: 400, imgHeight: 300, enabled: true }
    expect(makeSnapOptions({ ...base, scale: 1 })).toMatchObject({ threshold: SNAP_THRESHOLD_PX })
    expect(makeSnapOptions({ ...base, scale: 2 })?.threshold).toBe(SNAP_THRESHOLD_PX / 2)
    expect(makeSnapOptions({ ...base, enabled: false, scale: 1 })).toBeNull()
    expect(makeSnapOptions({ ...base, altKey: true, scale: 1 })).toBeNull()
    expect(makeSnapOptions({ ...base, imgWidth: 0, scale: 1 })).toBeNull()
  })

  it('snapShape/snapBoxTranslation：边缘/中心吸附到对象、画布中点与参考线并给出中文标签键', () => {
    const targets = collectSnapTargets([rect('a', 100, 80, 60, 40)], null, [{ axis: 'x', pos: 260 }], 400, 300)
    const opts = { targets, threshold: 6 }

    // 左缘 102 吸附对象 a 左缘 100 → 左对齐
    const leftAlign = snapShape(rect('m', 102, 30, 40, 30), opts)
    expect(leftAlign.shape).toMatchObject({ x: 100, y: 30, w: 40, h: 30 })
    expect(leftAlign.lines).toEqual([{ axis: 'x', pos: 100, label: 'alignLeft' }])

    // 水平中心 198→画布中点 200（右移 2）吸附并标注画布水平居中
    const center = snapShape(rect('m', 178, 30, 40, 30), opts)
    expect(center.shape).toMatchObject({ x: 180 })
    expect(center.lines).toContainEqual({ axis: 'x', pos: 200, label: 'canvasCenterX' })

    // 左缘 257 吸附参考线 260（右移 3）标注 guide
    const guide = snapShape(rect('m', 257, 30, 20, 20), opts)
    expect(guide.shape).toMatchObject({ x: 260 })
    expect(guide.lines).toEqual([{ axis: 'x', pos: 260, label: 'guide' }])

    // 超出阈值不吸附
    const far = snapBoxTranslation({ x: 300, y: 200, w: 20, h: 20 }, opts)
    expect(far).toEqual({ dx: 0, dy: 0, lines: [] })
  })

  it('snapPoint 与 snapResizePoint：端点与缩放控制点按轴吸附', () => {
    const targets = collectSnapTargets([rect('a', 90, 100, 100, 60)], null, [], 400, 300)
    const opts = { targets, threshold: 6 }

    const p = snapPoint({ x: 93, y: 298 }, opts)
    expect(p.point).toEqual({ x: 90, y: 300 })
    expect(p.lines).toEqual([
      { axis: 'x', pos: 90, label: 'edgeAlign' },
      { axis: 'y', pos: 300, label: 'canvasBottom' }
    ])

    // 拖右/下边控制点：只吸附对应边，标签按 end 映射
    const se = snapResizePoint('se', { x: 189, y: 162 }, opts)
    expect(se.point).toEqual({ x: 190, y: 160 })
    expect(se.lines.find((l) => l.axis === 'x')?.label).toBe('alignRight')

    // 拖左边控制点只改变 x，不吸附无关的 y
    const w = snapResizePoint('w', { x: 92, y: 55 }, opts)
    expect(w.point).toEqual({ x: 90, y: 55 })
    expect(w.lines).toHaveLength(1)
    expect(w.lines[0]).toMatchObject({ axis: 'x', pos: 90, label: 'alignLeft' })

    expect(snapPoint({ x: 103, y: 218 }, null)).toEqual({ point: { x: 103, y: 218 }, lines: [] })
  })
})
