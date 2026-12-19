/**
 * 快捷键字符串解析与匹配：'ctrl+f' / 'ctrl+shift+f' / 'meta+k'。
 * mac 上 meta 映射 Command；'ctrl' 不匹配 metaKey。
 */

export interface ShortcutBinding {
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
  key: string
}

export function parseShortcut(shortcut: string): ShortcutBinding | null {
  const parts = shortcut.toLowerCase().split('+').map(s => s.trim()).filter(s => s !== '')
  if (parts.length === 0) return null
  const binding: ShortcutBinding = { ctrl: false, meta: false, alt: false, shift: false, key: '' }
  for (const part of parts) {
    if (part === 'ctrl' || part === 'control') binding.ctrl = true
    else if (part === 'meta' || part === 'cmd' || part === 'command') binding.meta = true
    else if (part === 'alt' || part === 'option') binding.alt = true
    else if (part === 'shift') binding.shift = true
    else if (/^[a-z0-9]$/.test(part) || part.length === 1) binding.key = part
    else return null
  }
  return binding.key === '' ? null : binding
}

export function matchShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const binding = parseShortcut(shortcut)
  if (!binding) return false
  return (
    event.ctrlKey === binding.ctrl &&
    event.metaKey === binding.meta &&
    event.altKey === binding.alt &&
    event.shiftKey === binding.shift &&
    event.key.toLowerCase() === binding.key
  )
}
