import { describe, expect, it } from 'vitest'
import {
  computeHttpCanvasLayout,
  renderHttpMessagesToCanvas,
  type HttpCapturePane
} from '@/components/ui/display/httpUtils/httpCanvasRender'

interface CallRecord {
  op: string
  args: unknown[]
  fillStyle?: unknown
  font?: string
}

function createFakeDoc(overrideGetContext?: (canvas: unknown) => unknown) {
  const calls: CallRecord[] = []
  const state = { fillStyle: '' as unknown, font: '', textAlign: '', textBaseline: '', strokeStyle: '' as unknown, lineWidth: 1 }
  const ctx = {
    get fillStyle() { return state.fillStyle },
    set fillStyle(v: unknown) { state.fillStyle = v },
    get font() { return state.font },
    set font(v: string) { state.font = v },
    textAlign: '', textBaseline: '', strokeStyle: '', lineWidth: 1,
    measureText: (s: string) => ({ width: String(s).length * 8 }),
    fillRect: (...args: unknown[]) => calls.push({ op: 'fillRect', args, fillStyle: state.fillStyle }),
    strokeRect: (...args: unknown[]) => calls.push({ op: 'strokeRect', args, fillStyle: state.strokeStyle }),
    fillText: (...args: unknown[]) => calls.push({ op: 'fillText', args, fillStyle: state.fillStyle, font: state.font }),
    scale: (...args: unknown[]) => calls.push({ op: 'scale', args }),
    save: () => calls.push({ op: 'save', args: [] }),
    restore: () => calls.push({ op: 'restore', args: [] })
  }
  const fakeCanvas = {
    width: 0,
    height: 0,
    getContext: overrideGetContext ?? (() => ctx),
    toDataURL: () => 'data:image/png;base64,fake'
  }
  const doc = { createElement: (tag: string) => (tag === 'canvas' ? fakeCanvas : {}) } as unknown as Document
  return { doc, canvas: fakeCanvas, ctx, calls }
}

function makePane(overrides: Partial<HttpCapturePane> = {}): HttpCapturePane {
  return {
    kind: 'request',
    lines: [{ lineNumber: 1, text: 'GET / HTTP/1.1', tokens: [] }],
    lineStarts: [0],
    ...overrides
  }
}

describe('computeHttpCanvasLayout', () => {
  it('短行不换行；空行产生一个空行高度', () => {
    const plan = computeHttpCanvasLayout({
      panes: [makePane({ lines: [{ lineNumber: 1, text: 'abc', tokens: [] }, { lineNumber: 2, text: '', tokens: [] }], lineStarts: [0, 4] })],
      layout: 'single'
    }, () => 10)
    const rows = plan.panes[0].rows
    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({ lineIndex: 0, startCol: 0, endCol: 3, isWrapContinuation: false })
    expect(rows[1]).toMatchObject({ lineIndex: 1, startCol: 0, endCol: 0, isWrapContinuation: false })
    expect(rows[1].y - rows[0].y).toBeGreaterThan(0)
  })

  it('长行按宽度贪心软换行，区间连续且拼接还原原文本', () => {
    const text = '0123456789abcdefghijklmnopqrstuvwxyz' // 36 chars
    const plan = computeHttpCanvasLayout({
      panes: [makePane({ lines: [{ lineNumber: 1, text, tokens: [] }] })],
      layout: 'single',
      maxContentWidth: 120
    }, () => 10)
    const rows = plan.panes[0].rows
    expect(rows).toHaveLength(3)
    expect(rows.map(r => r.endCol - r.startCol)).toEqual([12, 12, 12])
    expect(rows.map(r => r.isWrapContinuation)).toEqual([false, true, true])
    expect(rows[0].startCol).toBe(0)
    expect(rows[rows.length - 1].endCol).toBe(text.length)
    for (let i = 1; i < rows.length; i++) expect(rows[i].startCol).toBe(rows[i - 1].endCol)
    const rebuilt = rows.map(r => text.slice(r.startCol, r.endCol)).join('')
    expect(rebuilt).toBe(text)
    // 面板宽度贴合内容且不小于 minPaneWidth（默认 420）
    expect(plan.panes[0].width).toBeGreaterThanOrEqual(420)
  })

  it('默认字宽区分全角与 ASCII（CJK 宽 = fontSize，ASCII 宽 = 0.6*fontSize）', () => {
    // fontSize=10 -> ASCII 6px，maxContentWidth=60 -> 每行 10 个 ASCII 字符
    const ascii = 'a'.repeat(23)
    const planAscii = computeHttpCanvasLayout({
      panes: [makePane({ fontSize: 10, lines: [{ lineNumber: 1, text: ascii, tokens: [] }] })],
      layout: 'single',
      maxContentWidth: 60
    })
    expect(planAscii.panes[0].rows.map(r => r.endCol - r.startCol)).toEqual([10, 10, 3])

    // CJK 字宽 10px -> 每行 6 个中文字符
    const cjk = '中文测试换行宽度验证'.repeat(3) // 30 个中文字符
    const planCjk = computeHttpCanvasLayout({
      panes: [makePane({ fontSize: 10, lines: [{ lineNumber: 1, text: cjk, tokens: [] }] })],
      layout: 'single',
      maxContentWidth: 62
    })
    expect(planCjk.panes[0].rows.map(r => r.endCol - r.startCol)).toEqual([6, 6, 6, 6, 6])
    expect(planCjk.panes[0].rows.map(r => cjk.slice(r.startCol, r.endCol)).join('')).toBe(cjk)
  })

  it('horizontal 与 vertical 拼接尺寸包含 pane 宽高、gap 与 padding', () => {
    const p1 = makePane({ lines: [{ lineNumber: 1, text: 'x'.repeat(30), tokens: [] }] })
    const p2 = makePane({ lines: [{ lineNumber: 1, text: 'y'.repeat(10), tokens: [] }] })
    const h = computeHttpCanvasLayout({ panes: [p1, p2], layout: 'horizontal', gap: 20, padding: 16 }, () => 10)
    const [h0, h1] = h.panes
    expect(h0).toMatchObject({ x: 16, y: 16 })
    expect(h1.x).toBe(16 + h0.width + 20)
    expect(h1.y).toBe(16)
    expect(h.cssWidth).toBe(h0.width + h1.width + 20 + 32)
    expect(h.cssHeight).toBe(Math.max(h0.height, h1.height) + 32)

    const v = computeHttpCanvasLayout({ panes: [p1, p2], layout: 'vertical', gap: 24, padding: 12 }, () => 10)
    const [v0, v1] = v.panes
    expect(v0).toMatchObject({ x: 12, y: 12 })
    expect(v1.x).toBe(12)
    expect(v1.y).toBe(12 + v0.height + 24)
    expect(v.cssHeight).toBe(v0.height + v1.height + 24 + 24)
    expect(v.cssWidth).toBe(Math.max(v0.width, v1.width) + 24)
  })

  it('左右拼接等宽等高（含行号槽位数差异与长短内容差异），短内容侧卡片铺满同高', () => {
    const p1 = makePane({
      title: 'Request',
      lines: Array.from({ length: 125 }, (_, i) => ({ lineNumber: i + 1, text: 'header-name: ' + 'v'.repeat(90), tokens: [] }))
    })
    const p2 = makePane({
      kind: 'response',
      title: 'Response',
      lines: Array.from({ length: 4 }, (_, i) => ({ lineNumber: i + 1, text: 'ok ' + i, tokens: [] }))
    })
    const plan = computeHttpCanvasLayout({
      panes: [p1, p2], layout: 'horizontal', minPaneWidth: 200, maxContentWidth: 260, gap: 16, padding: 12
    }, () => 6)
    const [a, b] = plan.panes
    expect(a.width).toBe(b.width)
    expect(a.height).toBe(b.height)
    expect(a.gutterWidth).not.toBe(b.gutterWidth)
    expect(b.rows.length).toBeGreaterThan(0)
    expect(a.x).toBe(12)
    expect(b.x).toBe(12 + a.width + 16)
    expect(plan.cssWidth).toBe(a.width + b.width + 16 + 24)
    expect(plan.cssHeight).toBe(a.height + 24)

    const fake = createFakeDoc()
    renderHttpMessagesToCanvas({
      panes: [p1, p2], layout: 'horizontal', minPaneWidth: 200, maxContentWidth: 260, gap: 16, padding: 12
    }, fake.doc)
    const renderPlan = computeHttpCanvasLayout({
      panes: [p1, p2], layout: 'horizontal', minPaneWidth: 200, maxContentWidth: 260, gap: 16, padding: 12
    }, () => 8)
    const borders = fake.calls.filter(c => c.op === 'strokeRect')
    expect(borders).toHaveLength(2)
    expect(borders[0].args[2]).toBe(borders[1].args[2])
    expect(borders[0].args[3]).toBe(borders[1].args[3])
    expect(borders[0].args[3]).toBe(renderPlan.panes[1].height)
  })

  it('上下拼接严格等宽且左边缘完全对齐，高度按各自内容行数自然伸缩', () => {
    const p1 = makePane({
      lines: Array.from({ length: 130 }, (_, i) => ({ lineNumber: i + 1, text: 'x'.repeat(80), tokens: [] }))
    })
    const p2 = makePane({
      kind: 'response',
      lines: Array.from({ length: 5 }, (_, i) => ({ lineNumber: i + 1, text: 'short-' + i, tokens: [] }))
    })
    const plan = computeHttpCanvasLayout({
      panes: [p1, p2], layout: 'vertical', minPaneWidth: 200, maxContentWidth: 260, gap: 14, padding: 10
    }, () => 6)
    const [a, b] = plan.panes
    expect(a.width).toBe(b.width)
    expect(a.x).toBe(10)
    expect(b.x).toBe(10)
    expect(a.gutterWidth).not.toBe(b.gutterWidth)
    expect(a.height).not.toBe(b.height)
    expect(b.y).toBe(10 + a.height + 14)
    expect(plan.cssWidth).toBe(a.width + 20)
    expect(plan.cssHeight).toBe(a.height + b.height + 14 + 20)
  })

  it('面板高度包含标题条（title 非空时）与最小 1 行高度', () => {
    const titled = computeHttpCanvasLayout({
      panes: [makePane({ title: 'Request', lines: [] })],
      layout: 'single'
    })
    const untitled = computeHttpCanvasLayout({
      panes: [makePane({ lines: [] })],
      layout: 'single'
    })
    expect(titled.panes[0].headerHeight).toBe(28)
    expect(untitled.panes[0].headerHeight).toBe(0)
    expect(titled.panes[0].height).toBe(titled.panes[0].headerHeight + 20 + 8)
  })

  it('超大尺寸触发 16384 上限时 scale 缩小且画布像素宽高均不超过 16384', () => {
    const lines = Array.from({ length: 20000 }, (_, i) => ({ lineNumber: i + 1, text: 'line', tokens: [] }))
    const pane = makePane({ lines })
    const plan = computeHttpCanvasLayout({ panes: [pane], layout: 'single' })
    expect(plan.cssHeight).toBeGreaterThan(16384)
    expect(plan.scale).toBeLessThan(1)
    expect(plan.scale).toBeGreaterThan(0)

    const fake = createFakeDoc()
    const result = renderHttpMessagesToCanvas({ panes: [pane], layout: 'single' }, fake.doc)
    expect(result.scale).toBeLessThan(1)
    expect(result.width).toBeLessThanOrEqual(16384)
    expect(result.height).toBeLessThanOrEqual(16384)
    expect(result.canvas.width).toBe(result.width)
    expect(result.canvas.height).toBe(result.height)
    expect(fake.calls.some(c => c.op === 'scale' && c.args[0] === result.scale)).toBe(true)
  })
})

describe('renderHttpMessagesToCanvas 绘制', () => {
  it('绘制行号、语法 token、非重叠高亮背景、3px 书签色条与标题', () => {
    const fake = createFakeDoc()
    const text1 = 'GET /api HTTP/1.1'
    const text2 = 'Host: example.com'
    const pane = makePane({
      kind: 'request',
      title: 'Request 面板',
      lines: [
        {
          lineNumber: 1,
          text: text1,
          tokens: [
            { type: 'method', text: 'GET', start: 0, end: 3 },
            { type: 'url', text: '/api', start: 4, end: 8 }
          ]
        },
        { lineNumber: 2, text: text2, tokens: [{ type: 'header-name', text: 'Host', start: 0, end: 4 }] }
      ],
      lineStarts: [0, text1.length + 1],
      // 两个高亮区间重叠 [4,8)：第二个应从 8 起被裁剪，避免重复叠色
      highlights: [
        { start: 4, end: 12, color: 'rgb(0 255 0)' },
        { start: 0, end: 8, color: 'rgb(var(--c-red-500, 239 68 68))' }
      ],
      bookmarks: [{ line: 2, color: 'rgb(1 2 3)' }]
    })
    const result = renderHttpMessagesToCanvas({ panes: [pane], layout: 'single' }, fake.doc)
    expect(result.canvas.toDataURL()).toContain('data:image/png')
    expect(fake.canvas.width).toBe(result.width)

    const texts = fake.calls.filter(c => c.op === 'fillText')
    expect(texts.map(c => c.args[0])).toContain('Request 面板')
    expect(texts.map(c => c.args[0])).toContain('GET')
    expect(texts.map(c => c.args[0])).toContain('1')
    expect(texts.map(c => c.args[0])).toContain('2')
    // method token 使用 600 粗体与对应 RGB 通道色
    const methodCall = texts.find(c => c.args[0] === 'GET')!
    expect(methodCall.font).toMatch(/^600 /)
    expect(methodCall.fillStyle).toBe('rgb(124 58 237)')

    const rects = fake.calls.filter(c => c.op === 'fillRect')
    const redRects = rects.filter(r => r.fillStyle === 'rgb(239 68 68)')
    const greenRects = rects.filter(r => r.fillStyle === 'rgb(0 255 0)')
    expect(redRects).toHaveLength(1)
    expect(greenRects).toHaveLength(1)
    // 排序后 [0,8) 在前，[4,12) 被裁剪为 [8,12)：两个色块 x 区间刚好首尾相接不重叠
    const [rx, , rw] = redRects[0].args as number[]
    const [gx, , gw] = greenRects[0].args as number[]
    expect(rx + rw).toBeCloseTo(gx, 5)
    expect(gw).toBeGreaterThan(0)

    const bookmarkRects = rects.filter(r => r.fillStyle === 'rgb(1 2 3)' && r.args[2] === 3)
    expect(bookmarkRects).toHaveLength(1)

    // 高亮背景先于文字绘制
    const firstRedIdx = fake.calls.findIndex(c => c.op === 'fillRect' && c.fillStyle === 'rgb(239 68 68)')
    const firstTokenTextIdx = fake.calls.findIndex(c => c.op === 'fillText' && c.args[0] === 'GET')
    expect(firstRedIdx).toBeGreaterThan(-1)
    expect(firstRedIdx).toBeLessThan(firstTokenTextIdx)
  })

  it('render 内优先使用 ctx.measureText 字宽换行', () => {
    const fake = createFakeDoc()
    const text = 'a'.repeat(50) // 每字符 measureText 返回 8px；maxContentWidth=100 -> 每行 12 字符（96px）
    const longPane = makePane({ lines: [{ lineNumber: 1, text, tokens: [] }] })
    renderHttpMessagesToCanvas({ panes: [longPane], layout: 'single', maxContentWidth: 100 }, fake.doc)
    // 行号 1 画一次，2..5（共 5 行软换行）各画一次 -> 行号 1 仅出现一次且文本按 12/12/12/12/2 切分
    const lineNumberCalls = fake.calls.filter(c => c.op === 'fillText' && c.args[0] === '1')
    expect(lineNumberCalls).toHaveLength(1)
    const segmentTexts = fake.calls
      .filter(c => c.op === 'fillText' && typeof c.args[0] === 'string' && String(c.args[0]).startsWith('a'))
      .map(c => String(c.args[0]))
    expect(segmentTexts).toEqual(['a'.repeat(12), 'a'.repeat(12), 'a'.repeat(12), 'a'.repeat(12), 'a'.repeat(2)])
  })

  it('空 lines 数组与 getContext 返回 null 时均不崩溃', () => {
    const fake = createFakeDoc()
    const empty = renderHttpMessagesToCanvas({ panes: [makePane({ lines: [] })], layout: 'single' }, fake.doc)
    expect(empty.width).toBeGreaterThan(0)
    expect(empty.height).toBeGreaterThan(0)

    const nullCtxFake = createFakeDoc(() => null)
    const res = renderHttpMessagesToCanvas({ panes: [makePane({ lines: [] })], layout: 'horizontal' }, nullCtxFake.doc)
    expect(res.width).toBeGreaterThan(0)
    expect(res.height).toBeGreaterThan(0)
  })
})
