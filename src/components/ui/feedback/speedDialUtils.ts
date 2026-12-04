/**
 * GSpeedDial 定位/延迟纯逻辑，公式与 PrimeVue v5 SpeedDial 源码一致。
 * linear 类型为 flex 流式布局（无坐标计算）；radius 缺省回退 count*20。
 */
import type { SpeedDialDirection, SpeedDialType } from '../types'

export const SPEED_DIAL_DIFF_X_VAR = '--g-speeddial-item-diff-x'
export const SPEED_DIAL_DIFF_Y_VAR = '--g-speeddial-item-diff-y'

export function isLinearType(type: SpeedDialType | undefined): boolean {
  return !type || type === 'linear'
}

/** 仅未传 radius 时回退为条目数 * 20；显式零值保留。 */
export function effectiveRadius(radius: number | undefined, count: number): number {
  return radius ?? count * 20
}

/** 密度径向布局同时保证动作之间及动作与主按钮之间的净间距。 */
export function densityRadius(count: number, type: SpeedDialType, buttonSize: number, itemSize: number, gap: number): number {
  const hubClearance = (buttonSize + itemSize) / 2 + gap
  if (count <= 1 || type === 'linear') return hubClearance
  const step = type === 'circle' ? 2 * Math.PI / count
    : (type === 'semi-circle' ? Math.PI : Math.PI / 2) / (count - 1)
  return Math.ceil(Math.max(hubClearance, (itemSize + gap) / (2 * Math.sin(step / 2))))
}

/** 展开时正序延迟，收起时逆序延迟 */
export function calculateTransitionDelay(
  index: number,
  count: number,
  transitionDelay: number,
  visible: boolean
): number {
  return (visible ? index : count - index - 1) * transitionDelay
}

export interface SpeedDialPointStyle {
  left?: string
  top?: string
}

function xCalc(value: number): string {
  return `calc(${value}px + var(${SPEED_DIAL_DIFF_X_VAR}, 0px))`
}

function yCalc(value: number): string {
  return `calc(${value}px + var(${SPEED_DIAL_DIFF_Y_VAR}, 0px))`
}

/** 落点相对按钮中心的有符号偏移；linear / 空列表返回 null */
export function pointOffset(
  index: number,
  count: number,
  type: SpeedDialType,
  direction: SpeedDialDirection,
  radius: number | undefined
): { dx: number; dy: number } | null {
  if (type === 'linear' || count <= 0) return null
  const r = effectiveRadius(radius, count)
  let dx: number
  let dy: number

  if (type === 'circle') {
    const step = (2 * Math.PI) / count
    dx = r * Math.cos(step * index)
    dy = r * Math.sin(step * index)
  } else if (type === 'semi-circle') {
    const step = count > 1 ? Math.PI / (count - 1) : 0
    const along = r * Math.cos(step * index)
    const across = r * Math.sin(step * index)
    if (direction === 'down') {
      dx = along
      dy = across
    } else if (direction === 'left') {
      dx = -across
      dy = along
    } else if (direction === 'right') {
      dx = across
      dy = along
    } else {
      dx = along
      dy = -across
    }
  } else {
    const step = count > 1 ? Math.PI / (2 * (count - 1)) : 0
    const along = r * Math.cos(step * index)
    const across = r * Math.sin(step * index)
    if (direction === 'up-right') {
      dx = along
      dy = -across
    } else if (direction === 'down-left') {
      dx = -across
      dy = along
    } else if (direction === 'down-right') {
      dx = across
      dy = along
    } else {
      dx = -along
      dy = -across
    }
  }
  return { dx, dy }
}

/** circle / semi-circle / quarter-circle 的落点（相对按钮中心）。
 * 统一返回带符号 left/top：item 依赖 translate(-50%,-50%) 居中于落点，
 * 混用 right/bottom 边缘锚定会多偏一个 item 尺寸，导致弧线歪斜、相邻项重叠。 */
export function calculatePointStyle(
  index: number,
  count: number,
  type: SpeedDialType,
  direction: SpeedDialDirection,
  radius: number | undefined
): SpeedDialPointStyle {
  const offset = pointOffset(index, count, type, direction, radius)
  if (!offset) return {}
  return { left: xCalc(offset.dx), top: yCalc(offset.dy) }
}

/** linear 类型 root/list 的 flex 方向（PrimeVue inlineStyles 同款） */
export function directionFlex(direction: SpeedDialDirection): {
  root: 'row' | 'row-reverse' | 'column' | 'column-reverse'
  alignItems?: 'center'
  justifyContent?: 'center'
} {
  switch (direction) {
    case 'up':
      return { root: 'column-reverse', alignItems: 'center' }
    case 'down':
      return { root: 'column', alignItems: 'center' }
    case 'left':
      return { root: 'row-reverse', justifyContent: 'center' }
    case 'right':
    default:
      return { root: 'row', justifyContent: 'center' }
  }
}

/** 键盘方向键 → 前/后导航（PrimeVue 源码同款映射） */
export function arrowKeyAction(direction: SpeedDialDirection, key: string): 'next' | 'prev' | null {
  const leftValid: SpeedDialDirection[] = ['left', 'up-right', 'down-left']
  const rightValid: SpeedDialDirection[] = ['right', 'up-left', 'down-right']
  switch (key) {
    case 'ArrowUp':
      return direction === 'down' ? 'prev' : 'next'
    case 'ArrowDown':
      return direction === 'down' ? 'next' : 'prev'
    case 'ArrowLeft':
      if (leftValid.includes(direction)) return 'next'
      if (rightValid.includes(direction)) return 'prev'
      return 'prev'
    case 'ArrowRight':
      if (leftValid.includes(direction)) return 'prev'
      if (rightValid.includes(direction)) return 'next'
      return 'next'
    default:
      return null
  }
}
