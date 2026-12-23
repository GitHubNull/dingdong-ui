import type { BinaryEditRegion } from './binaryTypes'

interface BinaryKeyboardOptions {
  getTotalSize: () => number
  getBytesPerLine: () => number
  getCursor: () => number
  getActiveRegion: () => BinaryEditRegion
  isReadonly: () => boolean
  moveCursor: (offset: number, extendSelection: boolean) => void
  selectAll: () => void
  inputHexNibble: (nibbleHex: string) => void
  inputAsciiChar: (charCode: number) => void
  cancelNibble: () => void
  openSearch: (withReplace: boolean) => void
  openGoto: () => void
  toggleBookmarkAtCursor: () => void
  undo: () => void
  redo: () => void
  copyHex: () => void
  copyBytes: () => void
  pasteOverwrite: () => void
}

function isEditableInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

export function useBinaryKeyboard(options: BinaryKeyboardOptions) {
  function handleKeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey
    const lowerKey = event.key.toLowerCase()

    // 快捷键即便在子控件中也可统一拦截（但输入框里保留原生复制粘贴撤销）
    if (mod && lowerKey === 'f') {
      event.preventDefault()
      options.openSearch(false)
      return
    }
    if (mod && lowerKey === 'h') {
      event.preventDefault()
      options.openSearch(true)
      return
    }
    if (mod && lowerKey === 'g') {
      event.preventDefault()
      options.openGoto()
      return
    }
    if (mod && lowerKey === 'b') {
      event.preventDefault()
      options.toggleBookmarkAtCursor()
      return
    }

    if (isEditableInputTarget(event.target)) return

    if (mod && lowerKey === 'z') {
      event.preventDefault()
      if (event.shiftKey) options.redo()
      else options.undo()
      return
    }
    if (mod && lowerKey === 'y') {
      event.preventDefault()
      options.redo()
      return
    }
    if (mod && lowerKey === 'a') {
      event.preventDefault()
      options.selectAll()
      return
    }
    if (mod && lowerKey === 'c') {
      event.preventDefault()
      if (event.shiftKey) options.copyBytes()
      else options.copyHex()
      return
    }
    if (mod && lowerKey === 'v') {
      event.preventDefault()
      options.pasteOverwrite()
      return
    }

    const total = options.getTotalSize()
    if (total <= 0) return
    const cols = options.getBytesPerLine()
    const current = Math.max(0, Math.min(total - 1, options.getCursor()))

    if (event.key === 'Escape') {
      options.cancelNibble()
      return
    }

    const navTarget = resolveNavigationOffset(event, current, cols, total)
    if (navTarget !== null) {
      event.preventDefault()
      options.cancelNibble()
      options.moveCursor(navTarget, event.shiftKey)
      return
    }

    if (options.isReadonly() || mod || event.altKey) return

    if (options.getActiveRegion() === 'hex') {
      if (/^[0-9a-f]$/i.test(event.key)) {
        event.preventDefault()
        options.inputHexNibble(event.key.toUpperCase())
      }
    } else if (event.key.length === 1) {
      const code = event.key.charCodeAt(0)
      if (code >= 32 && code <= 126) {
        event.preventDefault()
        options.inputAsciiChar(code)
      }
    }
  }

  return { handleKeydown }
}

function resolveNavigationOffset(
  event: KeyboardEvent,
  current: number,
  cols: number,
  total: number
): number | null {
  const maxOffset = total - 1
  const pageBytes = cols * 16
  switch (event.key) {
    case 'ArrowLeft':
      return Math.max(0, current - 1)
    case 'ArrowRight':
      return Math.min(maxOffset, current + 1)
    case 'ArrowUp':
      return Math.max(0, current - cols)
    case 'ArrowDown':
      return Math.min(maxOffset, current + cols)
    case 'PageUp':
      return Math.max(0, current - pageBytes)
    case 'PageDown':
      return Math.min(maxOffset, current + pageBytes)
    case 'Home':
      if (event.ctrlKey || event.metaKey) return 0
      return Math.floor(current / cols) * cols
    case 'End':
      if (event.ctrlKey || event.metaKey) return maxOffset
      return Math.min(maxOffset, (Math.floor(current / cols) + 1) * cols - 1)
    default:
      return null
  }
}
