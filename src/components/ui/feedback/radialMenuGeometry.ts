/**
 * 环形菜单几何计算（纯函数）
 *
 * 角度约定：0 指向正上方，顺时针为正（屏幕坐标 y 轴向下）。
 */
import type { RadialMenuPoint } from '../types'

export const TAU = Math.PI * 2

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** 极坐标 → 屏幕坐标 */
export function polarPoint(cx: number, cy: number, angle: number, radius: number): RadialMenuPoint {
  return {
    x: cx + radius * Math.sin(angle),
    y: cy - radius * Math.cos(angle)
  }
}

export interface RingRadii {
  inner: number
  outer: number
}

/** 第 level 环（1 起）的内外半径 */
export function ringRadii(
  level: number,
  hubRadius: number,
  ringWidth: number,
  ringGap: number
): RingRadii {
  const inner = hubRadius + (level - 1) * (ringWidth + ringGap)
  return { inner, outer: inner + ringWidth }
}

/** 可见 rings 环时的菜单直径 */
export function menuDiameter(
  rings: number,
  hubRadius: number,
  ringWidth: number,
  ringGap: number
): number {
  return 2 * (hubRadius + rings * (ringWidth + ringGap))
}

export interface SectorAngles {
  index: number
  start: number
  end: number
  center: number
}

/** n 个扇区均分整圆，第 1 项中心在正上方 */
export function sectorAngles(count: number): SectorAngles[] {
  if (count <= 0) return []
  const span = TAU / count
  return Array.from({ length: count }, (_, index) => {
    const center = index * span
    return { index, start: center - span / 2, end: center + span / 2, center }
  })
}

function format(value: number): string {
  return String(Number(value.toFixed(3)))
}

function pointText(point: RadialMenuPoint): string {
  return `${format(point.x)} ${format(point.y)}`
}

/** 单个环形扇区路径（annulus wedge） */
export function sectorPath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0
  const innerStart = pointText(polarPoint(cx, cy, startAngle, innerRadius))
  const outerStart = pointText(polarPoint(cx, cy, startAngle, outerRadius))
  const outerEnd = pointText(polarPoint(cx, cy, endAngle, outerRadius))
  const innerEnd = pointText(polarPoint(cx, cy, endAngle, innerRadius))
  return [
    `M ${innerStart}`,
    `L ${outerStart}`,
    `A ${format(outerRadius)} ${format(outerRadius)} 0 ${largeArc} 1 ${outerEnd}`,
    `L ${innerEnd}`,
    `A ${format(innerRadius)} ${format(innerRadius)} 0 ${largeArc} 0 ${innerStart}`,
    'Z'
  ].join(' ')
}

/** 单项时的完整圆环路径（配合 fill-rule="evenodd" 使用） */
export function fullRingPath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number
): string {
  const outer = format(outerRadius)
  const inner = format(innerRadius)
  const topOuter = pointText({ x: cx, y: cy - outerRadius })
  const bottomOuter = pointText({ x: cx, y: cy + outerRadius })
  const topInner = pointText({ x: cx, y: cy - innerRadius })
  const bottomInner = pointText({ x: cx, y: cy + innerRadius })
  return [
    `M ${topOuter}`,
    `A ${outer} ${outer} 0 1 1 ${bottomOuter}`,
    `A ${outer} ${outer} 0 1 1 ${topOuter}`,
    'Z',
    `M ${topInner}`,
    `A ${inner} ${inner} 0 1 0 ${bottomInner}`,
    `A ${inner} ${inner} 0 1 0 ${topInner}`,
    'Z'
  ].join(' ')
}

/** 扇区图标中心点 */
export function sectorIconPoint(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  centerAngle: number
): RadialMenuPoint {
  return polarPoint(cx, cy, centerAngle, (innerRadius + outerRadius) / 2)
}

/** 菜单整体适配视口的缩放比例（0.1–1） */
export function fitScale(
  diameter: number,
  viewportWidth: number,
  viewportHeight: number,
  margin = 8
): number {
  const available = Math.min(viewportWidth, viewportHeight) - margin * 2
  if (diameter <= 0 || available <= 0) return 0.1
  return clamp(available / diameter, 0.1, 1)
}

/** 将菜单中心点收进视口安全区（按缩放后尺寸计算） */
export function clampCenter(
  px: number,
  py: number,
  diameter: number,
  scale: number,
  viewportWidth: number,
  viewportHeight: number,
  margin = 8
): RadialMenuPoint {
  const half = (diameter * scale) / 2
  const minX = margin + half
  const maxX = viewportWidth - margin - half
  const minY = margin + half
  const maxY = viewportHeight - margin - half
  return {
    x: minX > maxX ? viewportWidth / 2 : clamp(px, minX, maxX),
    y: minY > maxY ? viewportHeight / 2 : clamp(py, minY, maxY)
  }
}