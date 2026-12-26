export interface MirrorPiece {
  text: string
  invisible: boolean
}

export function normalizeMirrorText(text: string): string {
  return text.replace(/\r\n?/g, '\n')
}

export function mirrorLines(text: string): string[] {
  return normalizeMirrorText(text).split('\n')
}

export function buildMirrorPieces(line: string, showInvisible: boolean, tabSize: number): MirrorPiece[] {
  if (!showInvisible) return line ? [{ text: line, invisible: false }] : []
  const pieces: MirrorPiece[] = []
  const flush = (text: string): void => {
    if (!text) return
    const last = pieces[pieces.length - 1]
    if (last && last.invisible === false) last.text += text
    else pieces.push({ text, invisible: false })
  }
  let column = 0
  let buffer = ''
  const pushInvisible = (text: string): void => {
    flush(buffer)
    buffer = ''
    const last = pieces[pieces.length - 1]
    if (last && last.invisible === true) last.text += text
    else pieces.push({ text, invisible: true })
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === ' ') {
      pushInvisible('·')
      column += 1
    } else if (ch === '\t') {
      const stop = column + tabSize - (column % tabSize)
      pushInvisible('→' + ' '.repeat(Math.max(0, stop - column - 1)))
      column = stop
    } else if (ch === '\u00a0') {
      pushInvisible('°')
      column += 1
    } else {
      buffer += ch
      column += 1
    }
  }
  flush(buffer)
  return pieces
}
