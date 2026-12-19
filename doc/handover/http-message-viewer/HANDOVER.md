# HANDOVER：HTTP 报文查看器（GHttpMessageViewer）

- 日期：2026-12-12（2026-12-19 补充 Ctrl+滚轮缩放与搜索栏收起态优化，随 `0.7.0` 发布）
- 状态：已完成（随 `0.7.0` 发布）
- 来源：主项目报文面板的 EditHere 批注（伸缩搜索栏 / 语法高亮 / 折叠 / 右键编解码 / 自动视图 / 标签拖拽 / 布局切换）+ 用户补充的单面板模式与 JSONPath/XPath 路径筛选

## 规格要点（批注 → 实现）

| 批注 | 实现 |
| --- | --- |
| 搜索栏点击伸缩 / hover 伸缩 / 图钉固定 | `useExpandableSearchBar` 状态机（collapsed/hover/expanded/pinned），hover 150ms 进 300ms 出，touch 禁用 hover |
| 语法高亮 | 自实现 tokenizer（`httpTokenizer.ts`）：请求行/状态行/headers/JSON/XML body 状态机 |
| JSON/XML 节点折叠 + 全展全收 | `httpFoldTree.ts` 折叠树（openLine/closeLine），`GHttpPrettyView` 箭头交互 + 全部展开/折叠按钮 |
| 行号 / 软换行 / 换行符 | 视图选项注入 `HttpViewerState`（provide/inject），工具条「视图」下拉切换 |
| 右键编解码（圆形菜单） | GRadialMenu，Base64/URL/HTML 实体/Unicode/Hex 双向（`httpCodecs.ts`），结果 GModal 弹窗可复制、软换行/换行符 |
| JSONPath/XPath 筛选（用户追加） | 美化视图选中节点 → 右键筛选入口 → `GHttpPathFilterModal` 实时求值预览；求值器为自实现子集（`jsonPath.ts`/`xPath.ts`），节点路径反推 `httpPathOfNode.ts` |
| 空态占满 | GEmpty（标题+提示），flex-1 填满 |
| 快捷键搜索 + 默认搜索配置 | `shortcut`（默认 ctrl+f，`httpShortcut.ts` 解析，支持 meta），`searchDefaults` 注入 GSearchInput options |
| 编辑 + Ctrl+Z/Y（最多 5 步） | `useHttpEdit` + textarea 覆盖层（透明文字、滚动天然同步）；`httpUndoStack.ts` 快照栈（500ms 打字合并、容量 5）；拦截原生撤销；IME composition 守护；仅原始视图可编辑（其他视图显示提示横幅） |
| 自动智能匹配显示方式 | `httpSniff.ts`：显式 contentType > headers Content-Type > 内容探测（JSON.parse / XML 特征 / HTML 特征 / 二进制控制字符比例） |
| 标签页拖拽换位 | `GHttpMessageTabHeader` + `useTabDragReorder`（过中线换位），键盘 ←/→ 可移动（a11y） |
| 布局切换 tabs/左右/上下 + 拖拽占比 | GSplitter（v-model:split，默认 50）；布局切换下拉（仅成对模式显示） |
| 单面板模式（用户追加） | `panels="both|request|response"`；单面板占满，无标签头/布局切换 |
| Ctrl+滚轮缩放字号（用户追加，2026-12-19） | `wheelZoom`（默认 `true`，可关闭）；报文区 Ctrl+滚轮按 5 档（`httpFontSizes.ts`）步进并夹取首尾，仅缩放悬停面板，与工具条菜单同源同步 |

## 文件清单

- 组件：`src/components/ui/display/GHttpMessageViewer.vue`（容器）、`GHttpMessagePanel.vue`、`GHttpMessageTabHeader.vue`、`GHttpMessageToolbar.vue`、`GHttpMessageViewTabs.vue`、`GHttpRawView.vue`、`GHttpPrettyView.vue`、`GHttpHexView.vue`、`GHttpRenderView.vue`、`GHttpMessageSearchBar.vue`、`GHttpCodecResultModal.vue`、`GHttpPathFilterModal.vue`、`GHttpMessageViewer.styles.css`（容器/面板/工具条/搜索栏/弹窗）+ `GHttpView.styles.css`（四视图行渲染/高亮/折叠/hex/render）
- 纯逻辑：`display/httpUtils/`（httpTypes / httpTokenizer / httpHighlight / httpSegments / httpSniff / httpFoldTree / httpHexDump / httpCodecs / httpUndoStack / httpSearch / httpShortcut / jsonPath / xPath / httpPathOfNode / httpViewStyle）
- composables：`display/composables/useHttpViewerState.ts`、`useExpandableSearchBar.ts`、`useHttpEdit.ts`、`useTabDragReorder.ts`
- i18n：`ui.httpViewer.*`（zh-CN/en-US 双语，约 40 键）
- 测试：`test/display/httpUtils/` 9 个纯逻辑 spec + `test/display/` 6 个组件 spec
- 演示：showcase `#/http-message-viewer`（4 节：基础+自动视图 / 布局切换 / 单面板+编辑 / 搜索+右键菜单）
- 文档：`doc/参考/展示.md` 追加组件 API；`doc/参考/README.md` 分包索引更新

## 设计决策与已知边界

- 零新增依赖：高亮/折叠/hex/编解码/撤销/JSONPath/XPath 全部自实现（硬约束）。
- 渲染视图安全：`<iframe sandbox="">`，禁脚本禁同源。
- 大报文：行数 > 2000 且未开软换行时启用 GVirtualScroller 虚拟滚动；编辑态禁用虚拟滚动；软换行 + 超大报文降级非虚拟。
- 编辑态与软换行互斥；撤销拦截浏览器原生 Ctrl+Z；二进制（Uint8Array）内容在 raw/pretty 按 UTF-8 有损解码，hex 视图原生支持字节。
- 导出 PNG/截图类菜单项只发 `export` 事件（需主项目落地，Tauri 有原生截图能力）；复制/下载有内置浏览器兜底（`exportDownload` 可关）。
- 显示选项不做 localStorage 持久化（主项目职责）。
- 搜索匹配高亮按展示行空间（line/column）传递；跨行匹配只高亮起始行。
- JSONPath 子集：`$`、`.key`、`['key']`、`[n]`、`[*]`、`..key`、`[?(@.f == v)]`；XPath 子集：`/`、`//`、`*`、`[n]`、`[@a='v']`、末尾 `text()`。

## 参照对齐修订（2026-12-12 第二轮，对照主项目原界面截图逐项核对）

第一版交付后被质疑保真度，逐类对照矩阵发现 6 项差距并已全部修复：

1. **搜索栏默认状态**：初版默认收缩为 6px 细条，原界面常态展开 → 改为默认展开，收起靠收起按钮/hover 远离，批注的伸缩/固定能力保留。
2. **搜索栏布局**：初版内嵌 GSearchInput（齿轮在输入框内右侧、自动滚动外露）→ 重写为参照布局：齿轮按钮在最左，弹层收纳 正则/大小写/全词/自动滚动 四项；输入框居中；↑↓/图钉/收起在右。
3. **请求面板视图标签**：初版请求面板也有「渲染」→ 请求面板仅 原始/美化/十六进制，渲染建议回退 raw。
4. **发送到菜单**：初版默认空目标导致菜单隐藏 → 缺省内置三项（编解码器/比较左/比较右），`sendTargets` 可覆盖、显式 `[]` 隐藏。
5. **顶栏状态区**：补齐 `--- 未选择请求 HTTP/1.1` / 有数据时显示 `METHOD URL` 或 `status statusText` + 协议。
6. **编辑提示横幅噪音**：初版在 editable+非原始视图常显黄色横幅 → 移除，编辑直接在原始视图可用。

第二轮浏览器验收（修复后重跑）：状态区文案、请求 3 tab/响应 4 tab、搜索栏默认展开且齿轮在左、发送到默认三项、空态占满（emptyRect≈contentRect）、hover 远离收缩/靠近展开、搜索命中 1/1 高亮、右键环形菜单——全部通过。

## 空间撑满修订（2026-12-12 第三轮，用户截图指出数据不足时内容区留白）

问题链：GRadialMenu 触发器根节点是 `inline-block`（且 scoped 选择器无法命中子组件根——该类经 $attrs 透传不带父 scope id），打断了面板 flex 链，导致内容区高度=内容自然高度、搜索栏悬在半空、下方大片留白。

修复：
1. 面板内用自有 `g-http-message-panel__radial-wrap` 包裹 GRadialMenu + `:deep(.g-radial-menu)` 覆盖为 flex 填充（不依赖 scope id 穿透）。
2. 三个文本视图非虚拟分支加 `.g-http-view__rows`（flex 列、min-height:100%）+ `.g-http-view__filler` 填充区：数据不足时行号槽（灰底+右边线、sticky 左）随填充区延伸到底部。
3. 编辑态 textarea 覆盖层 `min-height: 100%`，点击填充区任意位置聚焦编辑器。

浏览器实测（1920px，左右布局/单面板）：内容区 288px、填充区 188px、行号轨 188px、搜索栏贴底（偏差 <2px）、编辑器 252px 全高可点。新增 2 个 filler 单测。

## 全面保真自查修订（2026-12-12 第四轮，主动对照 5 张参照截图）

1. **工具条位置上移**：tabs 布局下 发送到/视图/导出 从视图标签行移到顶部标签头右侧（对齐参照图 1）；工具条支持 `state` prop 外置注入（容器取活动面板暴露的 state），面板内 inject 兜底。
2. **分栏面板头补齐**：split 布局每个面板新增头部行（类型图标+名称、协议、`---`、状态文本、工具条右置），对齐参照图 2。
3. **tab 内协议冗余移除**：协议只显示在状态区，tab 仅 图标+名称+徽标（method/status）。
4. **菜单图标**：发送到三项用 dd-decoder/dd-comparer 领域图标；导出六项加图片/复制/下载图标；视图选项改为 左图标+右侧 ✓ 勾选（弃复选框），对齐参照图 3/4。
5. **软换行默认开启**：参照图 3 中软换行带 ✓，容器/面板 `wordWrap` 默认改 true。
6. **搜索栏按钮带边框**：齿轮/↑/↓/图钉/收起改为带边框方按钮，对齐参照图 1 底栏。
7. **顺带修复参数漂移**：重构容器为 `panelProps(kind)` 同源传递，此前分栏分支漏传 editable/searchDefaults/ref 等（分栏下编辑与快捷键曾失效）。
8. 新增 4 个结构测试锁定：tabs 工具条在标签头、split 面板头内容与工具条、split 空态文案、split 工具条事件 kind。

浏览器复验（1920px）：tabs 顶栏 `请求POST 响应200 --- POST /api/users HTTP/1.1 + 四图标`、split 双面板头、三菜单图标与勾选态、软换行默认 ✓、单面板工具条内嵌视图行——全部通过。

## 验收记录

- `pnpm type-check`：零错误
- `pnpm test`：110 spec / 899 用例全绿（基线 93/721 + 新增 17/178）
- `pnpm pack --pack-destination tmp`：成功，产物含 28 个新文件，零 showcase/test/doc 泄漏
- showcase 构建通过；Chrome DevTools MCP 真实浏览器验收（127.0.0.1:5200）：标签切换、JSON 折叠（11 行→4 行）、搜索高亮与计数（1/1）、右键环形菜单 Base64 编码弹窗（结果 `ICAiY29kZSI6IDAs` 正确）、JSONPath 筛选（`$.data` 实时预览）、左右分栏拖拽（50%→57.8%）、单面板模式（无标签头/布局切换）、编辑 + Ctrl+Z 撤销（回退成功）、搜索栏悬停展开/离开收起/图钉固定

## 未实现 / 可选未做

- 导出的 PNG/截图四项仅事件（无浏览器端实现，依赖主项目原生能力）
- 跨行搜索匹配不高亮后续行
- 字体设置仅 5 档字号（12/13/14/16/18px，支持工具条选择与 Ctrl+滚轮缩放），无字族选择
- 未提交、未发布（按硬约束默认）

## Ctrl+滚轮缩放补充验收（2026-12-19）

- `wheelZoom`（默认 `true`）透传至面板，报文区 Ctrl+滚轮在 5 档间步进，仅作用悬停面板；关闭后或不按 Ctrl 时不拦截默认行为。
- `pnpm type-check` 零错误；`pnpm test` 111 spec / 907 用例全绿；`pnpm pack --pack-destination tmp` 成功且无泄漏。
- Chrome DevTools MCP 隔离实例实测（showcase 新增「Ctrl+滚轮缩放字号」演示）：13→14→16→14px 跳档、工具条激活档位同步、双面板互不影响、非 Ctrl 滚轮与 `wheelZoom=false` 均不缩放且不 `preventDefault`。

## 搜索栏收起态体验优化（2026-12-19）

- 问题：原收起态仅 6px 空白细条，必须贴到底部边界才能触发 hover，且无功能提示。
- 优化：热区扩至 17px（1px 边框 + 12px 提示条 + 底部 4px 余量，余量同样响应 hover/点击）；常态居中显示「抓手 + 搜索图标 + 展开搜索栏」提示，悬停/聚焦时主题色高亮、抓手变宽，150ms 预热后再展开。

## 行号槽紧凑化与单行复制（2026-12-19，随 `0.7.1` 发布）

- 行号槽由固定 `3.5rem`（56px）改为按最大行号位数计算 `calc(Nch + 1rem)`（两位数实测 29px），填充槽与编辑态 textarea 左内边距同源同步。
- 抽取内部组件 `GHttpLineGutter.vue`：原始/美化视图行悬停时行号淡出、居中显示复制按钮，点击经 `httpUtils/httpClipboard.ts`（Clipboard API + 选区降级，弹窗复制同步复用）复制当前展示行文本并显示 1.2s ✓；编辑态禁用以免拦截编辑器点击。
