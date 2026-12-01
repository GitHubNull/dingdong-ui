/**
 * GTimeline 布局/对齐纯逻辑。
 * vertical 布局 align 取 left/right/alternate；horizontal 取 top/bottom/alternate。
 * 不匹配的组合按布局默认归一（vertical→left，horizontal→bottom）。
 */
import type { TimelineAlign, TimelineLayout } from '../types'

export type ResolvedTimelineAlign = 'left' | 'right' | 'top' | 'bottom'

export function isHorizontalLayout(layout: TimelineLayout | undefined): boolean {
  return layout === 'horizontal'
}

export function resolveTimelineAlign(
  layout: TimelineLayout | undefined,
  align: TimelineAlign | undefined,
  index: number
): ResolvedTimelineAlign {
  const horizontal = isHorizontalLayout(layout)
  if (align === 'alternate') {
    if (horizontal) return index % 2 === 0 ? 'top' : 'bottom'
    return index % 2 === 0 ? 'left' : 'right'
  }
  if (horizontal) {
    return align === 'top' ? 'top' : 'bottom'
  }
  return align === 'right' ? 'right' : 'left'
}
