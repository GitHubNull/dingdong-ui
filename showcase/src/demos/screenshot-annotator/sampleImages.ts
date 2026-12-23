// 离线 Canvas 绘制示例底图，不依赖外部网络图片资源

const MONO_FONT = '13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const SANS_FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, font: string, color: string) {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(value, x, y)
}

export function createHttpSampleCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 1360
  canvas.height = 800
  const ctx = canvas.getContext('2d')!

  // 窗口底色与顶栏
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, 1360, 800)
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(0, 0, 1360, 44)
  ;['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.beginPath()
    ctx.arc(24 + i * 20, 22, 6, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
  })
  text(ctx, 'DingDong Security Workbench — HTTP Repeater  /  #REQ-20261223-084', 92, 27, `600 13px ${SANS_FONT}`, '#e2e8f0')
  roundRect(ctx, 1170, 10, 86, 24, 4, '#2563eb')
  text(ctx, '发送请求', 1190, 27, `600 12px ${SANS_FONT}`, '#ffffff')
  roundRect(ctx, 1264, 10, 76, 24, 4, '#334155')
  text(ctx, '发送到…', 1276, 27, `12px ${SANS_FONT}`, '#cbd5e1')

  // 左侧会话列表
  ctx.fillStyle = '#f1f5f9'
  ctx.fillRect(0, 44, 220, 756)
  text(ctx, '会话列表（12）', 16, 74, `600 12px ${SANS_FONT}`, '#475569')
  const sessions = [
    ['POST /api/v1/auth/login', '200', true],
    ['GET /api/v1/orders?page=1', '200', false],
    ['PUT /api/v1/users/profile', '200', false],
    ['GET /api/v1/admin/config', '403', false],
    ['POST /api/v1/upload/avatar', '413', false],
    ['DELETE /api/v1/session/88', '204', false]
  ] as const
  sessions.forEach(([label, code, active], i) => {
    const y = 92 + i * 54
    roundRect(ctx, 10, y, 200, 44, 6, active ? '#dbeafe' : '#ffffff', active ? '#93c5fd' : '#e2e8f0')
    text(ctx, label, 18, y + 20, `12px ${MONO_FONT}`, '#1e293b')
    text(ctx, code, 18, y + 36, `11px ${MONO_FONT}`, code === '200' || code === '204' ? '#16a34a' : '#dc2626')
  })

  // 请求面板
  roundRect(ctx, 236, 60, 556, 700, 8, '#ffffff', '#e2e8f0')
  text(ctx, '请求 Request', 254, 88, `600 14px ${SANS_FONT}`, '#0f172a')
  roundRect(ctx, 254, 104, 62, 24, 4, '#dcfce7')
  text(ctx, 'POST', 268, 121, `600 12px ${MONO_FONT}`, '#15803d')
  roundRect(ctx, 324, 104, 380, 24, 4, '#f8fafc', '#cbd5e1')
  text(ctx, 'https://api.example.com/api/v1/auth/login', 332, 121, `12px ${MONO_FONT}`, '#1e293b')

  const reqLines: Array<[string, string]> = [
    ['POST /api/v1/auth/login HTTP/1.1', '#1d4ed8'],
    ['Host: api.example.com', '#334155'],
    ['Content-Type: application/json; charset=utf-8', '#334155'],
    ['Authorization: Bearer eyJhbGciOiJIUzI1NiJ9', '#334155'],
    ['X-Trace-Id: trace-8f21c0a4', '#334155'],
    ['', '#334155'],
    ['{', '#0f172a'],
    ['  "username": "security_admin",', '#0f172a'],
    ['  "password": "SuperSecret@2026!",', '#dc2626'],
    ['  "accessKey": "AKIAIOSFODNN7EXAMPLE",', '#dc2626'],
    ['  "role": "administrator",', '#0f172a'],
    ['  "permissions": ["read", "write", "deploy"],', '#0f172a'],
    ['  "mfaToken": "993821",', '#0f172a'],
    ['  "rememberMe": true', '#0f172a'],
    ['}', '#0f172a']
  ]
  reqLines.forEach(([line, color], i) => {
    text(ctx, String(i + 1).padStart(2, ' '), 250, 166 + i * 26, `12px ${MONO_FONT}`, '#94a3b8')
    text(ctx, line, 284, 166 + i * 26, MONO_FONT, color)
  })
  roundRect(ctx, 252, 590, 524, 150, 6, '#f8fafc', '#e2e8f0')
  text(ctx, '审计提示', 268, 618, `600 12px ${SANS_FONT}`, '#b45309')
  text(ctx, '1. password / accessKey / mfaToken 属于敏感凭证字段', 268, 644, `12px ${SANS_FONT}`, '#475569')
  text(ctx, '2. 外发报告前建议使用「打码」或「涂黑」工具遮蔽凭证', 268, 668, `12px ${SANS_FONT}`, '#475569')
  text(ctx, '3. 双击已有文字标注可二次编辑内容', 268, 692, `12px ${SANS_FONT}`, '#475569')
  text(ctx, '快捷键：Ctrl+Z 撤销 / Ctrl+Y 重做', 268, 724, `12px ${MONO_FONT}`, '#64748b')

  // 响应面板
  roundRect(ctx, 808, 60, 536, 700, 8, '#ffffff', '#e2e8f0')
  text(ctx, '响应 Response', 826, 88, `600 14px ${SANS_FONT}`, '#0f172a')
  roundRect(ctx, 958, 72, 74, 24, 4, '#dcfce7')
  text(ctx, '200 OK', 968, 89, `600 12px ${MONO_FONT}`, '#15803d')
  text(ctx, '42 ms  ·  1.28 KB  ·  application/json', 1044, 89, `12px ${MONO_FONT}`, '#64748b')

  const resLines: Array<[string, string]> = [
    ['HTTP/1.1 200 OK', '#1d4ed8'],
    ['Content-Type: application/json; charset=utf-8', '#334155'],
    ['Set-Cookie: session_id=sess_9f8e7d6c5b; HttpOnly', '#334155'],
    ['X-RateLimit-Remaining: 42', '#334155'],
    ['', '#334155'],
    ['{', '#0f172a'],
    ['  "code": 0,', '#0f172a'],
    ['  "message": "login success",', '#16a34a'],
    ['  "data": {', '#0f172a'],
    ['    "userId": 10086,', '#0f172a'],
    ['    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",', '#dc2626'],
    ['    "refreshToken": "rt_51ab92cd77e04f2a",', '#dc2626'],
    ['    "expiresIn": 7200,', '#0f172a'],
    ['    "internalService": "10.20.30.41:8080"', '#b45309'],
    ['  }', '#0f172a'],
    ['}', '#0f172a']
  ]
  resLines.forEach(([line, color], i) => {
    text(ctx, String(i + 1).padStart(2, ' '), 822, 140 + i * 26, `12px ${MONO_FONT}`, '#94a3b8')
    text(ctx, line, 856, 140 + i * 26, MONO_FONT, color)
  })

  roundRect(ctx, 824, 580, 504, 160, 6, '#eff6ff', '#bfdbfe')
  text(ctx, '可用标注工具速览', 840, 608, `600 13px ${SANS_FONT}`, '#1d4ed8')
  const tips = [
    '方框 / 椭圆 / 箭头：圈出关键状态码、内网 IP 与返回字段',
    '打码 / 涂黑：隐藏 token、Cookie、手机号等敏感数据',
    '序号标记：按 1、2、3 自动编号，适合写操作步骤说明',
    '局部放大镜：放大较小字号或复杂参数，便于评审阅读',
    '文字标注：单击放置文本，双击已有文本弹出编辑器修改'
  ]
  tips.forEach((tip, i) => text(ctx, `• ${tip}`, 840, 634 + i * 22, `12px ${SANS_FONT}`, '#334155'))

  ctx.fillStyle = '#f1f5f9'
  ctx.fillRect(0, 772, 1360, 28)
  text(ctx, 'UTF-8  |  行 15，列 18  |  代理：127.0.0.1:8080  |  TLS 1.3', 16, 791, `11px ${MONO_FONT}`, '#64748b')
  return canvas
}

export function createDashboardSampleCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 1360
  canvas.height = 800
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, 1360, 800)
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, 220, 800)
  text(ctx, 'Insight 安全态势平台', 24, 48, `700 17px ${SANS_FONT}`, '#f8fafc')
  const menu = ['总览大盘', '攻击面监测', '告警处置中心', '漏洞扫描任务', '资产拓扑', '报表与订阅', '系统设置']
  menu.forEach((item, i) => {
    if (i === 0) roundRect(ctx, 12, 78 + i * 46, 196, 36, 6, '#2563eb')
    text(ctx, item, 28, 101 + i * 46, `13px ${SANS_FONT}`, i === 0 ? '#ffffff' : '#94a3b8')
  })

  text(ctx, '总览大盘 · 最近 24 小时', 252, 52, `700 20px ${SANS_FONT}`, '#0f172a')
  text(ctx, '数据更新时间：2026-12-23 14:30:00（每 5 分钟自动刷新）', 252, 78, `12px ${SANS_FONT}`, '#64748b')

  const cards = [
    ['今日拦截攻击', '128,934', '+18.2%', '#2563eb'],
    ['高危未闭环告警', '37', '-6.5%', '#dc2626'],
    ['在线探针 / 总数', '286 / 292', '97.9%', '#16a34a'],
    ['平均响应耗时', '84 ms', '+3.1%', '#d97706']
  ] as const
  cards.forEach(([label, value, trend, accent], i) => {
    const x = 252 + i * 274
    roundRect(ctx, x, 102, 254, 120, 10, '#ffffff', '#e2e8f0')
    ctx.fillStyle = accent
    ctx.fillRect(x, 102, 4, 120)
    text(ctx, label, x + 20, 132, `13px ${SANS_FONT}`, '#64748b')
    text(ctx, value, x + 20, 178, `700 32px ${SANS_FONT}`, '#0f172a')
    text(ctx, `环比 ${trend}`, x + 20, 204, `12px ${SANS_FONT}`, accent)
  })

  // 柱状图卡片
  roundRect(ctx, 252, 240, 660, 300, 10, '#ffffff', '#e2e8f0')
  text(ctx, '各时段攻击拦截趋势', 272, 274, `600 15px ${SANS_FONT}`, '#1e293b')
  const bars = [42, 58, 35, 72, 96, 64, 118, 132, 88, 156, 142, 105]
  bars.forEach((v, i) => {
    const h = v * 1.35
    ctx.fillStyle = i === 9 ? '#ef4444' : '#3b82f6'
    ctx.fillRect(286 + i * 50, 500 - h, 30, h)
    text(ctx, `${i * 2}:00`, 280 + i * 50, 520, `10px ${MONO_FONT}`, '#64748b')
  })

  // 环形占比卡片
  roundRect(ctx, 930, 240, 418, 300, 10, '#ffffff', '#e2e8f0')
  text(ctx, '威胁类型分布', 950, 274, `600 15px ${SANS_FONT}`, '#1e293b')
  const slices = [
    { label: 'SQL 注入 34%', color: '#ef4444', start: 0, end: 0.34 },
    { label: 'XSS 跨站 27%', color: '#f59e0b', start: 0.34, end: 0.61 },
    { label: '暴力破解 23%', color: '#3b82f6', start: 0.61, end: 0.84 },
    { label: '其他 16%', color: '#94a3b8', start: 0.84, end: 1 }
  ]
  let angleOffset = -Math.PI / 2
  slices.forEach((s, i) => {
    ctx.beginPath()
    ctx.moveTo(1040, 390)
    ctx.arc(1040, 390, 88, angleOffset, angleOffset + (s.end - s.start) * Math.PI * 2)
    ctx.closePath()
    ctx.fillStyle = s.color
    ctx.fill()
    angleOffset += (s.end - s.start) * Math.PI * 2
    ctx.fillStyle = s.color
    ctx.fillRect(1156, 326 + i * 34, 12, 12)
    text(ctx, s.label, 1176, 337 + i * 34, `12px ${SANS_FONT}`, '#334155')
  })

  // 告警列表
  roundRect(ctx, 252, 556, 1096, 220, 10, '#ffffff', '#e2e8f0')
  text(ctx, '实时高危告警（点击行查看详情）', 272, 588, `600 15px ${SANS_FONT}`, '#1e293b')
  const rows = [
    ['#AL-9041', 'SQL 注入尝试', '203.0.113.24', '/api/v1/orders/detail', '高危', '待处置'],
    ['#AL-9040', '目录遍历探测', '198.51.100.77', '/static/../../etc/passwd', '高危', '已拦截'],
    ['#AL-9039', '登录口令爆破', '192.0.2.15', '/api/v1/auth/login', '中危', '已封禁']
  ]
  rows.forEach((row, i) => {
    const y = 622 + i * 46
    ctx.fillStyle = i === 0 ? '#fef2f2' : '#f8fafc'
    ctx.fillRect(268, y - 20, 1064, 38)
    text(ctx, row[0], 282, y + 4, MONO_FONT, '#475569')
    text(ctx, row[1], 392, y + 4, `12px ${SANS_FONT}`, '#1e293b')
    text(ctx, row[2], 560, y + 4, MONO_FONT, '#1e293b')
    text(ctx, row[3], 720, y + 4, MONO_FONT, '#1e293b')
    text(ctx, row[4], 1040, y + 4, `600 12px ${SANS_FONT}`, i === 0 ? '#dc2626' : '#d97706')
    text(ctx, row[5], 1140, y + 4, `12px ${SANS_FONT}`, i === 0 ? '#dc2626' : '#16a34a')
  })
  return canvas
}
