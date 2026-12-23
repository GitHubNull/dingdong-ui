export type BinaryHighlightColor = 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'cyan'

export const BINARY_HIGHLIGHT_COLORS: readonly BinaryHighlightColor[] = [
  'blue',
  'green',
  'amber',
  'red',
  'violet',
  'cyan'
]

export const HIGHLIGHT_CLASS_MAP: Record<BinaryHighlightColor, string> = {
  blue: 'g-binary-editor__hl--blue',
  green: 'g-binary-editor__hl--green',
  amber: 'g-binary-editor__hl--amber',
  red: 'g-binary-editor__hl--red',
  violet: 'g-binary-editor__hl--violet',
  cyan: 'g-binary-editor__hl--cyan'
}
