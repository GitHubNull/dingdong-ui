/**
 * 内容类型媒体判定（纯函数）：image / video / audio / pdf。
 */
export function isRenderableMediaType(contentType: string): { isRenderable: boolean; mediaType: string } {
  if (!contentType) return { isRenderable: false, mediaType: 'unknown' }

  const type = contentType.toLowerCase().split(';')[0].trim()

  if (type.startsWith('image/')) return { isRenderable: true, mediaType: 'image' }
  if (type.startsWith('video/')) return { isRenderable: true, mediaType: 'video' }
  if (type.startsWith('audio/')) return { isRenderable: true, mediaType: 'audio' }
  if (type === 'application/pdf') return { isRenderable: true, mediaType: 'pdf' }

  return { isRenderable: false, mediaType: 'text' }
}
