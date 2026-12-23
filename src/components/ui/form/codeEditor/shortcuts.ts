import type { CodeEditorShortcuts } from '../../types/form'

export const DEFAULT_CODE_EDITOR_SHORTCUTS: Required<CodeEditorShortcuts> = {
  undo: 'Mod+Z',
  redo: 'Mod+Shift+Z',
  search: 'Mod+F',
  replace: 'Mod+H',
  moveLineUp: 'Mod+ArrowUp',
  moveLineDown: 'Mod+ArrowDown',
  deleteLine: 'Mod+D',
  zoomIn: 'Mod+Shift+=',
  zoomOut: 'Mod+Shift+-',
  toUpperCase: 'Mod+Shift+U',
  toLowerCase: 'Mod+Shift+L'
}

interface ParsedShortcut {
  mod: boolean
  ctrl: boolean
  meta: boolean
  shift: boolean
  alt: boolean
  key: string
  plus: boolean
  minus: boolean
}

const KEY_ALIASES: Record<string, string> = {
  arrowup: 'arrowup',
  arrowdown: 'arrowdown',
  arrowleft: 'arrowleft',
  arrowright: 'arrowright',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  esc: 'escape',
  return: 'enter',
  space: ' ',
  del: 'delete'
}

export function parseShortcut(spec: string | undefined): ParsedShortcut | null {
  if (!spec) return null
  const trimmed = spec.trim()
  if (!trimmed) return null
  let keyPart = ''
  let modifierPart = ''
  if (trimmed === '+' || trimmed === 'plus') {
    keyPart = '+'
  } else if (trimmed.endsWith('++')) {
    keyPart = '+'
    modifierPart = trimmed.slice(0, -2)
  } else {
    const index = trimmed.lastIndexOf('+')
    if (index === -1) {
      keyPart = trimmed
    } else {
      keyPart = trimmed.slice(index + 1).trim()
      modifierPart = trimmed.slice(0, index)
    }
  }
  if (!keyPart) return null
  const parts = modifierPart.split('+').map(part => part.trim()).filter(Boolean)
  const parsed: ParsedShortcut = {
    mod: false,
    ctrl: false,
    meta: false,
    shift: false,
    alt: false,
    key: '',
    plus: false,
    minus: false
  }
  for (const part of parts) {
    const lower = part.toLowerCase()
    if (lower === 'mod') parsed.mod = true
    else if (lower === 'ctrl' || lower === 'control') parsed.ctrl = true
    else if (lower === 'meta' || lower === 'cmd' || lower === 'command') parsed.meta = true
    else if (lower === 'shift') parsed.shift = true
    else if (lower === 'alt' || lower === 'option') parsed.alt = true
  }
  const lowerKey = keyPart.toLowerCase()
  if (lowerKey === '+' || lowerKey === 'plus') parsed.plus = true
  else if (lowerKey === '-' || lowerKey === 'minus') parsed.minus = true
  else parsed.key = KEY_ALIASES[lowerKey] || lowerKey
  return parsed
}

export function matchesShortcut(event: KeyboardEvent, spec: string | undefined): boolean {
  const parsed = parseShortcut(spec)
  if (!parsed) return false
  const eventKey = (event.key || '').toLowerCase()
  if (parsed.mod) {
    if (!event.ctrlKey && !event.metaKey) return false
  } else {
    if (event.ctrlKey !== parsed.ctrl) return false
    if (event.metaKey !== parsed.meta) return false
  }
  if (event.shiftKey !== parsed.shift) return false
  if (event.altKey !== parsed.alt) return false
  if (parsed.plus) return eventKey === '+' || eventKey === '='
  if (parsed.minus) return eventKey === '-' || eventKey === '_'
  if (parsed.key === '=') return eventKey === '=' || eventKey === '+'
  if (parsed.key === ' ') return eventKey === ' ' || event.code === 'Space'
  return eventKey === parsed.key
}

export function formatShortcut(spec: string | undefined): string {
  if (!spec) return ''
  const parsed = parseShortcut(spec)
  if (!parsed) return spec
  const parts: string[] = []
  if (parsed.mod) parts.push('Ctrl')
  if (parsed.ctrl) parts.push('Ctrl')
  if (parsed.meta) parts.push('Meta')
  if (parsed.shift) parts.push('Shift')
  if (parsed.alt) parts.push('Alt')
  if (parsed.plus) parts.push('+')
  else if (parsed.minus) parts.push('-')
  else if (parsed.key === 'arrowup') parts.push('↑')
  else if (parsed.key === 'arrowdown') parts.push('↓')
  else if (parsed.key === 'arrowleft') parts.push('←')
  else if (parsed.key === 'arrowright') parts.push('→')
  else parts.push(parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key.replace(/^./, c => c.toUpperCase()))
  return parts.join('+')
}

export function resolveShortcuts(shortcuts: CodeEditorShortcuts | undefined): Required<CodeEditorShortcuts> {
  return {
    undo: shortcuts?.undo || DEFAULT_CODE_EDITOR_SHORTCUTS.undo,
    redo: shortcuts?.redo || DEFAULT_CODE_EDITOR_SHORTCUTS.redo,
    search: shortcuts?.search || DEFAULT_CODE_EDITOR_SHORTCUTS.search,
    replace: shortcuts?.replace || DEFAULT_CODE_EDITOR_SHORTCUTS.replace,
    moveLineUp: shortcuts?.moveLineUp || DEFAULT_CODE_EDITOR_SHORTCUTS.moveLineUp,
    moveLineDown: shortcuts?.moveLineDown || DEFAULT_CODE_EDITOR_SHORTCUTS.moveLineDown,
    deleteLine: shortcuts?.deleteLine || DEFAULT_CODE_EDITOR_SHORTCUTS.deleteLine,
    zoomIn: shortcuts?.zoomIn || DEFAULT_CODE_EDITOR_SHORTCUTS.zoomIn,
    zoomOut: shortcuts?.zoomOut || DEFAULT_CODE_EDITOR_SHORTCUTS.zoomOut,
    toUpperCase: shortcuts?.toUpperCase || DEFAULT_CODE_EDITOR_SHORTCUTS.toUpperCase,
    toLowerCase: shortcuts?.toLowerCase || DEFAULT_CODE_EDITOR_SHORTCUTS.toLowerCase
  }
}
