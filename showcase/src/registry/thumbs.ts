/** 组件缩略线稿：数据驱动的 SVG 形状，统一 200x120 坐标系 */

export type ThumbKind =
  | 'button'
  | 'input'
  | 'tags'
  | 'toggle'
  | 'select'
  | 'form'
  | 'table'
  | 'tree'
  | 'org'
  | 'timeline'
  | 'list'
  | 'picklist'
  | 'dataview'
  | 'pagination'
  | 'nav'
  | 'tabs'
  | 'overlay'
  | 'drawer'
  | 'feedback'
  | 'loader'
  | 'display'
  | 'layout'
  | 'speeddial'
  | 'icon'
  | 'generic'

export interface ThumbShape {
  kind: 'rect' | 'circle' | 'line' | 'path'
  x?: number
  y?: number
  width?: number
  height?: number
  radius?: number
  cx?: number
  cy?: number
  r?: number
  x1?: number
  y1?: number
  x2?: number
  y2?: number
  d?: string
  filled?: boolean
}

const rect = (x: number, y: number, width: number, height: number, radius = 4): ThumbShape => ({
  kind: 'rect',
  x,
  y,
  width,
  height,
  radius
})
const line = (x1: number, y1: number, x2: number, y2: number): ThumbShape => ({ kind: 'line', x1, y1, x2, y2 })
const circle = (cx: number, cy: number, r: number, filled = false): ThumbShape => ({ kind: 'circle', cx, cy, r, filled })
const path = (d: string): ThumbShape => ({ kind: 'path', d })

export const thumbShapes: Record<ThumbKind, ThumbShape[]> = {
  button: [rect(62, 46, 76, 28, 14), line(82, 60, 118, 60), path('M126 56 l4 4 -4 4')],
  input: [line(40, 34, 86, 34), rect(40, 44, 120, 32, 6), line(52, 60, 110, 60), line(118, 54, 118, 66)],
  tags: [
    rect(26, 42, 148, 36, 8),
    rect(34, 52, 38, 16, 8),
    rect(80, 52, 34, 16, 8),
    rect(122, 52, 42, 16, 8),
    line(152, 57, 158, 63),
    line(158, 57, 152, 63)
  ],
  toggle: [rect(56, 46, 44, 28, 14), circle(86, 60, 9, true), line(112, 60, 144, 60)],
  select: [rect(48, 44, 104, 32, 6), line(58, 60, 100, 60), path('M128 57 l6 6 6 -6')],
  form: [rect(52, 16, 96, 88, 8), rect(64, 28, 72, 12, 3), rect(64, 48, 72, 12, 3), rect(64, 68, 72, 14, 3), rect(64, 90, 36, 8, 4)],
  table: [
    rect(28, 24, 144, 72, 6),
    line(28, 42, 172, 42),
    line(28, 60, 172, 60),
    line(28, 78, 172, 78),
    line(72, 24, 72, 96),
    line(116, 24, 116, 96),
    line(150, 24, 150, 96)
  ],
  tree: [rect(40, 16, 52, 16, 4), rect(70, 48, 52, 16, 4), rect(70, 80, 52, 16, 4), line(66, 32, 66, 88), line(66, 56, 70, 56), line(66, 88, 70, 88)],
  org: [
    rect(76, 14, 48, 18, 4),
    rect(34, 70, 44, 18, 4),
    rect(122, 70, 44, 18, 4),
    path('M100 32 v20 M100 52 H56 v18 M100 52 H144 v18')
  ],
  timeline: [
    line(78, 14, 78, 106),
    circle(78, 28, 5, true),
    circle(78, 60, 5),
    circle(78, 92, 5),
    line(92, 28, 152, 28),
    line(92, 60, 138, 60),
    line(92, 92, 158, 92)
  ],
  list: [
    rect(40, 20, 120, 20, 4),
    rect(40, 50, 120, 20, 4),
    rect(40, 80, 120, 20, 4),
    line(54, 30, 140, 30),
    line(54, 60, 132, 60),
    line(54, 90, 146, 90)
  ],
  picklist: [
    rect(28, 22, 62, 76, 6),
    rect(110, 22, 62, 76, 6),
    line(36, 40, 82, 40),
    line(36, 56, 76, 56),
    line(36, 72, 82, 72),
    line(118, 40, 164, 40),
    line(118, 56, 158, 56),
    line(118, 72, 164, 72),
    path('M96 50 l-5 5 5 5'),
    path('M104 70 l5 5 -5 5')
  ],
  dataview: [rect(30, 22, 62, 36, 5), rect(108, 22, 62, 36, 5), rect(30, 66, 62, 32, 5), rect(108, 66, 62, 32, 5)],
  pagination: [
    rect(50, 48, 24, 24, 4),
    rect(114, 48, 24, 24, 4),
    { kind: 'rect', x: 82, y: 48, width: 24, height: 24, radius: 4, filled: true },
    path('M38 54 l-6 6 6 6'),
    path('M162 54 l6 6 -6 6')
  ],
  nav: [
    rect(30, 50, 34, 12, 6),
    rect(78, 50, 30, 12, 6),
    rect(122, 50, 44, 12, 6),
    path('M70 56 l4 4 -4 4'),
    path('M114 56 l4 4 -4 4')
  ],
  tabs: [line(30, 74, 170, 74), rect(30, 42, 40, 32, 6), line(84, 58, 118, 58), line(130, 58, 158, 58)],
  overlay: [rect(28, 18, 144, 84, 8), rect(66, 36, 84, 48, 6), line(80, 52, 136, 52), line(80, 64, 120, 64)],
  drawer: [rect(28, 18, 144, 84, 8), line(118, 18, 118, 102), line(44, 40, 100, 40), line(44, 56, 84, 56), line(128, 40, 160, 40), line(128, 56, 152, 56)],
  feedback: [rect(30, 38, 140, 44, 10), circle(48, 60, 8, true), line(64, 54, 150, 54), line(64, 66, 118, 66)],
  loader: [circle(100, 60, 26), path('M100 34 a26 26 0 0 1 22 38')],
  display: [
    rect(36, 40, 72, 20, 10),
    line(48, 50, 96, 50),
    circle(132, 50, 12),
    line(36, 74, 116, 74),
    line(36, 88, 92, 88),
    rect(128, 72, 40, 14, 7)
  ],
  layout: [
    rect(28, 20, 144, 80, 8),
    line(96, 20, 96, 100),
    line(40, 48, 84, 48),
    line(40, 62, 76, 62),
    line(108, 44, 158, 44),
    line(108, 60, 144, 60),
    line(90, 54, 90, 66),
    line(102, 54, 102, 66)
  ],
  speeddial: [
    circle(100, 64, 16),
    circle(52, 64, 9),
    circle(78, 32, 9),
    circle(122, 32, 9),
    circle(148, 64, 9),
    path('M84 64 H61 M88 52 L84 40 M112 52 L116 40 M116 64 H139')
  ],
  icon: [path('M100 28 L128 60 L100 92 L72 60 Z'), circle(100, 60, 10)],
  generic: [rect(40, 28, 120, 16, 4), rect(40, 52, 120, 16, 4), rect(40, 76, 80, 16, 4)]
}
