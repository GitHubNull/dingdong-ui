/** 标题 → 稳定锚点 id（示例锚点与右侧目录共用） */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9一-龥]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** 示例锚点：分组前缀保证跨组同名示例（Basic/Single 等）的 id 唯一 */
export function exampleAnchorId(group: string | undefined, title: string): string {
  return slugify(group ? `${group} ${title}` : title)
}
