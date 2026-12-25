/**
 * textarea.value 会把 \r\n（及孤立 \r）归一化为 \n，selectionStart/End 因此处于
 * 「TA(LF) 坐标系」，与内部文本（可能含 CRLF）错位——每多一个前置 \r\n 偏 1 字符。
 * 这里提供两个坐标系的双向换算，以及把 TA 空间的编辑保 EOL 回写到视图文本。
 */

/** 文本中 \r\n 的 \r 下标列表（孤立 \r 被归一化为 \n 是等长替换，不影响偏移） */
export function crPositions(text: string): number[] {
  const positions: number[] = []
  let i = text.indexOf('\r')
  while (i !== -1) {
    if (text.charCodeAt(i + 1) === 10) positions.push(i)
    i = text.indexOf('\r', i + 1)
  }
  return positions
}

/** 与浏览器对 textarea.value 的归一化等价：\r\n → \n，孤立 \r → \n */
export function toTaText(text: string): string {
  if (text.indexOf('\r') === -1) return text
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
}

/** TA(LF) 偏移 → 视图文本偏移；crs 须为同一视图文本的 crPositions 结果 */
export function taToViewOffset(crs: number[], taOffset: number): number {
  // 第 k 个 \r 的 TA 坐标为 crs[k] - k；统计 TA 坐标严格小于 taOffset 的 \r 个数
  let lo = 0
  let hi = crs.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (crs[mid] - mid < taOffset) lo = mid + 1
    else hi = mid
  }
  return taOffset + lo
}

/** 视图文本偏移 → TA(LF) 偏移；crs 须为同一视图文本的 crPositions 结果 */
export function viewToTaOffset(crs: number[], viewOffset: number): number {
  let lo = 0
  let hi = crs.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (crs[mid] < viewOffset) lo = mid + 1
    else hi = mid
  }
  return viewOffset - lo
}

/**
 * 把 textarea 输入（TA 文本 + TA 选区）回写为视图文本：diff 在 TA 空间进行，
 * 边界换算回视图坐标后拼接，既有 \r\n 全部保留，仅编辑点插入 LF 内容。
 */
export function applyTaViewEdit(
  prevView: string,
  nextTaText: string,
  taSelStart: number,
  taSelEnd: number
): { nextView: string; viewSelStart: number; viewSelEnd: number } {
  const prevTa = toTaText(prevView)
  const crs = crPositions(prevView)
  if (prevTa === nextTaText) {
    return {
      nextView: prevView,
      viewSelStart: taToViewOffset(crs, taSelStart),
      viewSelEnd: taToViewOffset(crs, taSelEnd)
    }
  }
  let prefix = 0
  const maxPrefix = Math.min(prevTa.length, nextTaText.length)
  while (prefix < maxPrefix && prevTa[prefix] === nextTaText[prefix]) prefix++
  let suffix = 0
  while (
    suffix < prevTa.length - prefix &&
    suffix < nextTaText.length - prefix &&
    prevTa[prevTa.length - 1 - suffix] === nextTaText[nextTaText.length - 1 - suffix]
  ) suffix++
  const viewStart = taToViewOffset(crs, prefix)
  const viewEnd = taToViewOffset(crs, prevTa.length - suffix)
  const inserted = nextTaText.slice(prefix, nextTaText.length - suffix)
  const nextView = prevView.slice(0, viewStart) + inserted + prevView.slice(viewEnd)
  return {
    nextView,
    viewSelStart: viewStart + Math.max(0, Math.min(inserted.length, taSelStart - prefix)),
    viewSelEnd: viewStart + Math.max(0, Math.min(inserted.length, taSelEnd - prefix))
  }
}
