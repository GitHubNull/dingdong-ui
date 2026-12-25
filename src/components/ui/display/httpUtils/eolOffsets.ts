/**
 * textarea.value 把 CRLF 归一化为 LF，选区偏移与含 CRLF 的展示文本不在同一坐标系。
 * 逐字符双指针走查做双向换算；孤立 \r 等长归一不影响偏移。
 */

/** LF(textarea) 偏移 → 展示文本（可能含 CRLF）偏移 */
export function lfOffsetToContent(content: string, offset: number): number {
  let c = 0
  let l = 0
  while (c < content.length && l < offset) {
    if (content.charCodeAt(c) === 13 && content.charCodeAt(c + 1) === 10) {
      c += 2
      l += 1
    } else {
      c += 1
      l += 1
    }
  }
  return c
}

/** 展示文本（可能含 CRLF）偏移 → LF(textarea) 偏移 */
export function contentOffsetToLf(content: string, offset: number): number {
  let c = 0
  let l = 0
  const target = Math.max(0, Math.min(content.length, offset))
  while (c < target) {
    if (content.charCodeAt(c) === 13 && content.charCodeAt(c + 1) === 10) c += 2
    else c += 1
    l += 1
  }
  return l
}
