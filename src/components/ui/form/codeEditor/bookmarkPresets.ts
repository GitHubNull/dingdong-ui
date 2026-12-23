import type { Component } from 'vue'
import { ddIconComponent } from '../../icon/ddIconComponent'
import type { CodeEditorBookmarkIcon } from '../../types/form'

export const BOOKMARK_ICON_KEYS: CodeEditorBookmarkIcon[] = ['flag', 'pin', 'hash', 'dot', 'check', 'warning', 'note']

export const BOOKMARK_ICONS: Record<CodeEditorBookmarkIcon, Component> = {
  flag: ddIconComponent('dd-flag', { accent: 'inherit' }),
  pin: ddIconComponent('dd-pin', { accent: 'inherit' }),
  hash: ddIconComponent('dd-hashtag', { accent: 'inherit' }),
  dot: ddIconComponent('dd-record', { accent: 'inherit' }),
  check: ddIconComponent('dd-check', { accent: 'inherit' }),
  warning: ddIconComponent('dd-warning', { accent: 'inherit' }),
  note: ddIconComponent('dd-notes', { accent: 'inherit' })
}

export const DEFAULT_BOOKMARK_ICON: CodeEditorBookmarkIcon = 'flag'
export const DEFAULT_BOOKMARK_COLOR = 'rgb(var(--c-blue-500, 59 130 246))'

export interface BookmarkColorPreset {
  key: string
  value: string
}

export const BOOKMARK_COLORS: BookmarkColorPreset[] = [
  { key: 'blue', value: 'rgb(var(--c-blue-500, 59 130 246))' },
  { key: 'green', value: 'rgb(var(--c-green-500, 34 197 94))' },
  { key: 'amber', value: 'rgb(var(--c-amber-500, 245 158 11))' },
  { key: 'red', value: 'rgb(var(--c-red-500, 239 68 68))' },
  { key: 'violet', value: 'rgb(var(--c-violet-500, 139 92 246))' },
  { key: 'gray', value: 'rgb(var(--c-gray-500, 107 114 128))' }
]

export function normalizeBookmarkIcon(key?: string): CodeEditorBookmarkIcon {
  if (key && key in BOOKMARK_ICONS) return key as CodeEditorBookmarkIcon
  return DEFAULT_BOOKMARK_ICON
}

export function resolveBookmarkIcon(key?: string): Component {
  return BOOKMARK_ICONS[normalizeBookmarkIcon(key)]
}
