export interface HexScrollMetrics {
  scrollTop: number
  clientHeight: number
  scrollHeight: number
}

export interface MinimapViewport {
  top: number
  height: number
}

/** 短报文内容块的最小绘制高度，保证视口滑块可见且不把少量行拉伸铺满整列 */
export const MINIMAP_MIN_CONTENT_HEIGHT = 24

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/** 内容块高度：每行 1px（下限 24px，避免滑块不可见），行数超过轨道高时压缩铺满 */
export function minimapContentHeight(
  lineCount: number,
  trackHeight: number,
  minHeight = MINIMAP_MIN_CONTENT_HEIGHT
): number {
  const track = Math.max(0, Math.floor(trackHeight))
  if (track <= 0) return 0
  const lines = Math.max(1, Math.floor(lineCount))
  return Math.min(track, Math.max(Math.min(minHeight, track), lines))
}

export function calculateMinimapViewport(
  metrics: HexScrollMetrics,
  trackHeight: number,
  minimumHeight = 14,
  contentHeight = trackHeight
): MinimapViewport {
  const track = Math.max(0, trackHeight)
  const content = Math.max(0, Math.min(track, contentHeight))
  if (content <= 0) return { top: 0, height: 0 }
  if (metrics.scrollHeight <= metrics.clientHeight || metrics.scrollHeight <= 0) {
    return { top: 0, height: content }
  }
  const height = Math.min(content, Math.max(
    Math.min(minimumHeight, content),
    content * metrics.clientHeight / metrics.scrollHeight
  ))
  const maximumScroll = metrics.scrollHeight - metrics.clientHeight
  const ratio = maximumScroll > 0 ? clamp(metrics.scrollTop / maximumScroll, 0, 1) : 0
  return { top: ratio * (content - height), height }
}

export function scrollTopFromMinimapPointer(
  pointerY: number,
  trackHeight: number,
  metrics: HexScrollMetrics,
  minimumHeight = 14,
  contentHeight = trackHeight
): number {
  const content = Math.max(0, Math.min(trackHeight, contentHeight))
  const maximumScroll = Math.max(0, metrics.scrollHeight - metrics.clientHeight)
  if (!maximumScroll || content <= 0) return 0
  const viewport = calculateMinimapViewport(metrics, trackHeight, minimumHeight, content)
  const availableTrack = content - viewport.height
  if (availableTrack <= 0) return 0
  const clampedY = clamp(pointerY, 0, content)
  const ratio = clamp((clampedY - viewport.height / 2) / availableTrack, 0, 1)
  return ratio * maximumScroll
}

/** 每个画布像素行对应的报文行下标：在内容块高度内映射（行少于像素时一行占多像素，反之多行合并）。 */
export function sampledLineIndices(lineCount: number, pixelHeight: number): number[] {
  const lines = Math.max(0, Math.floor(lineCount))
  const rows = Math.max(0, Math.floor(pixelHeight))
  if (lines === 0 || rows === 0) return []
  if (rows === 1) return [0]
  return Array.from({ length: rows }, (_, row) => (
    Math.min(lines - 1, Math.round(row * (lines - 1) / (rows - 1)))
  ))
}
