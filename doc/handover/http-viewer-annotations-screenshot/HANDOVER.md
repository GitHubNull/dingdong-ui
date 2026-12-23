# GHttpMessageViewer 高亮/行号注释与截图标注交接

## 范围与目标

在 `0.12.0`（commit `dfb62b5`）之上实现，已约定**不 commit、不 push、不打 tag、不升版本、不发布 npm**；不新增第三方依赖、不改 `pnpm-lock.yaml`。

### 1. GHttpMessageViewer 对齐 GCodeEditor 的标记能力

1. **选区背景高亮**（仅可打印文本的 `raw` / `pretty` 视图，`hex` 与 `render` 不支持）：
   - 选中非空文本后弹出紧凑色板浮层，分「普通颜色」（6 色）与「荧光色」（6 色）两组，另支持自定义 `<input type="color">` 与「清除高亮」。
   - `highlights` 采用按侧隔离映射 `HttpViewerHighlights = { request?: HttpHighlightRange[]; response?: HttpHighlightRange[] }`，支持受控与非受控（内部状态 + `update:highlights`）。
   - `HttpHighlightRange = { start: number; end: number; color?: string }` 坐标为该视图规范行文本偏移（raw 用原始 `content` 字符偏移，pretty 用 `allLines.map(l => l.text).join('\n')` 偏移）；折叠/隐藏头行不影响其它行高亮位置。
   - 选区 DOM Range → 偏移转换跳过行号槽、折叠按钮、换行符提示等非正文文本节点；可编辑态 textarea 用 `selectionStart/selectionEnd`。
2. **行号位置标记注释**：
   - 点击行号槽（复制按钮除外）打开与 GCodeEditor 同款 `CodeEditorBookmarkNote`（注释、图标、颜色、保存/删除/取消），复用 `CodeEditorBookmarkTooltip` 悬停提示。
   - `bookmarks` 为按侧映射 `HttpViewerBookmarks`，`v-model:bookmarks` 受控/非受控双支持；`bookmarkIcon`（默认 `flag`）、`bookmarkColor` 可配；`highlightable` / `bookmarkable` 默认 `true`。
   - 保留原行号悬停复制（`copy-line`）行为；`hex` 视图不支持标记。

### 2. 新独立组件 `GScreenshotAnnotator`

- 位置：`src/components/ui/display/GScreenshotAnnotator.vue`（纯面板：工具条 + 画布工作区，可直接内嵌，也可放进 GModal）。
- 全部标注图形以矢量 `ScreenshotShape[]` 存于 base image 自然像素坐标系；显示与导出共用同一 Canvas 2D 绘制管线，导出叠加水印后输出 PNG。
- 12 项功能全部实现：椭圆/矩形框（颜色/边框粗细）、箭头/线（颜色/粗细；无向/单向/双向；三角/圆/方端头；直线/曲线/折线）、马赛克打码与纯黑涂黑、自由画笔、文字（字号/颜色/加粗/左中右对齐/背景色含无填充，支持点击已存在文字再次编辑）、序号标记（从 1 自增）、橡皮擦（点击或拖过图形删除整条标注，单次历史提交）、撤销/重做（含快捷键与禁用态）、水印配置（文字/颜色/字号/不透明度/角度/平铺间距，prop 受控与面板编辑双支持）、局部放大镜（框选区域按倍率放大并带边框）、另存为 PNG 与复制到系统剪贴板（支持 `services.saveBlob` / `services.copyBlob` 宿主接管）、滚动长图（自绘分块拼接渲染，零授权弹窗）。

### 3. GHttpMessageViewer 截图入口（自绘渲染报文成图）

- 报文截图通过 `httpCanvasRender.ts` 直接按 token 配色、行号、高亮与书签标记绘制文本到 Canvas（不走 DOM 截图、不用 `getDisplayMedia`、无权限弹窗），天然支持虚拟滚动外的完整长报文分块拼接。
- 支持单独请求、单独响应、左右拼接（`horizontal`）、上下拼接（`vertical`）以及完整长图拼接（`scroll`）。
- 工具条新增截图下拉按钮（`GHttpScreenshotMenu`）与截图标注弹窗宿主（`GHttpScreenshotHost`，内嵌 GModal fullscreen + `GScreenshotAnnotator`）。
- 导出菜单原有 4 个 PNG 项接通内置实现（`builtinScreenshot` 默认 `true`，设 `false` 则维持仅 emit `export` 给宿主）：
  - `visiblePng` / `fullPng`：渲染可视区/完整报文并打开标注弹窗（可继续标注后另存/复制）。
  - `copyVisible` / `copyFull`：渲染可视区/完整报文并直接复制 PNG 到系统剪贴板。
- `GHttpMessageViewer` expose 新增 `openScreenshot(scope?)`、`captureScreenshot(scope?, mode?): Promise<string>`（返回 PNG dataURL）。

## 验收口径

- `pnpm type-check` 零错误；`pnpm test` 全绿且文件/用例只增不减；`pnpm pack --pack-destination tmp` 成功且产物无 showcase/test/doc 泄漏；`cd showcase && pnpm build` 通过。
- 所有源码/测试文件 ≤500 行；scoped CSS；BEM 类名；无运行时 Tailwind 拼接；无 ResizeObserver；CSS 无写死主题 hex、无 `prefers-color-scheme` 暗块。
- `doc/参考/展示.md`、`doc/参考/README.md`、根 `README.md`、handover 索引与结果文档、showcase 演示同步。
- Chrome DevTools MCP 隔离实例真实浏览器验收（1440 / 768 / 375 emulate），覆盖高亮/行号注释/各类标注绘制/擦除/撤销重做/水印/放大镜/另存复制/长图截图。
