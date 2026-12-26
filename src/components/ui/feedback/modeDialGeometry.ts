/**
 * 模式拨盘几何计算（纯函数）
 *
 * 角度约定：0° 指向正上方，顺时针为正；拨盘旋转角为盘面附加的顺时针角度。
 * 第 i 项扇区中心位于 i * (360 / count)，盘旋转 r 后其屏幕角度为 i * span + r，
 * 对准顶部固定指示标（屏幕 0°）时 r = -i * span。
 */

export function sectorSpanDeg(count: number): number {
  return count > 0 ? 360 / count : 0
}

/** 第 index 项对准顶部指示标所需的盘旋转角 */
export function rotationForIndex(index: number, count: number): number {
  if (count <= 0) return 0
  const rotation = -(((index % count) + count) % count) * sectorSpanDeg(count)
  return rotation || 0
}

/** 给定盘旋转角，项 index 的屏幕角度（归一化到 [0, 360)） */
export function screenAngleDeg(index: number, count: number, rotation: number): number {
  if (count <= 0) return 0
  const angle = (index * sectorSpanDeg(count) + rotation) % 360
  return (angle + 360) % 360
}

/** 给定盘旋转角，对准顶部指示标的项下标（就近取） */
export function candidateIndex(rotation: number, count: number): number {
  if (count <= 0) return -1
  const span = sectorSpanDeg(count)
  const index = Math.round(-rotation / span)
  return ((index % count) + count) % count
}

/** 将任意旋转角吸附到最近的扇区对齐角 */
export function snapRotation(rotation: number, count: number): number {
  if (count <= 0) return 0
  const span = sectorSpanDeg(count)
  return Math.round(rotation / span) * span
}

/** 距离（度）归一化到 [-180, 180)，用于指针拖拽的角差计算 */
export function angularDeltaDeg(from: number, to: number): number {
  let delta = (to - from) % 360
  if (delta > 180) delta -= 360
  if (delta < -180) delta += 360
  return delta
}

/** 指针坐标相对中心的角度（0°=正上方，顺时针为正） */
export function pointerAngleDeg(cx: number, cy: number, x: number, y: number): number {
  return Math.atan2(x - cx, -(y - cy)) * 180 / Math.PI
}

/**
 * 吸附时跳过禁用扇区：返回距目标旋转角最近的可选扇区下标。
 * disabled 为禁用项下标集合；空集时等价于 candidateIndex。
 */
export function nearestEnabledIndex(rotation: number, count: number, disabled: ReadonlySet<number>): number {
  if (count <= 0) return -1
  let best = -1
  let bestDistance = Infinity
  for (let index = 0; index < count; index++) {
    if (disabled.has(index)) continue
    const distance = Math.abs(rotation - rotationForIndex(index, count))
    if (distance < bestDistance) {
      best = index
      bestDistance = distance
    }
  }
  return best
}
