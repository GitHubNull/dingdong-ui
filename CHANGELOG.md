# 变更日志

本文件记录 dingdong-ui 的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.18.0] - 2026-12-27

### Added

- `GTextarea` 行号与不可打印字符显形：新增 `showLineNumbers`（行号 gutter，软换行时锚定每个逻辑行首行高度，滚动同步）、`showInvisible`（空格 `·`、Tab `→` 按 `tabSize` 对齐制表位、行尾 `↵`、不换行空格 `°`）、`tabSize`（默认 4）；两个开关任一开启即进入透明 textarea + 镜像层渲染模式，CRLF 按 textarea 语义归一为 LF，复制内容不受显形记号污染。
- 新增 `GModeDial`（feedback）：相机 PASM 式拟物模式转盘。`items` 沿圆周均布为扇区，第 1 项在正上方顺时针排布；默认模式扇区即按钮直接点击选中，←/→ 移动焦点；`rotatable` 开启整盘旋转（拖拽盘面为物理旋转语义，滚轮/方向键为选择语义），目标项对准盘外顶部固定指示标后吸附选中，禁用扇区自动跳过，中心钮点击确认；外部修改 `modelValue` 时盘体自动对齐。与 GRadialMenu（右键弹出多环径向菜单）定位不同。
- 新增 `GNumberPad`（basic）：0-9 多位数字键盘，计算器布局，实体键盘 0-9/Backspace/Delete/Escape 可用；`numerals` 逐位切换键帽与显示屏字形（阿拉伯 / 中文简体 / 中文大写 / 古罗马，罗马无零按学界惯例显示 N），v-model 恒为阿拉伯数字串；`decimal` 开启小数点输入（仅阿拉伯字形，布局变为 0-·-退格、C 红底白字独占整行，最多一个小数点，空值补 `0.`，`maxlength` 按含点原始长度计数）。

## [0.17.0] - 2026-12-27

### Added

- `GSwitch` 竖排布局：`orientation="vertical"` 滑轨整体竖直、圆点上下滑动，density 几何同步转为纵向。
- `GSwitch` 双侧状态展示：`activeText` / `inactiveText` 在开关左（开）右（关）两侧显示状态文案；`activeIcon` / `inactiveIcon` 可将某一侧换成图标（同侧图标优先）；点击任一侧直接切到对应状态（点击当前侧不触发，禁用/加载不响应），当前侧高亮。
- `GSwitch` 滑块定制：`thumbShape="square"` 方形底盘；`checkedThumbColor` / `uncheckedThumbColor` 底盘分状态配色；`activeColor` / `inactiveColor` 两侧文字/图标恒定色（内联生效，不再随当前态灰化）。
- `GSwitch` 图标滑块模式：`checkedThumbIcon` / `uncheckedThumbIcon` 让整个滑块为图标（无底盘/阴影），随状态切换并沿轨道滑动（竖排为上下），优先于圆点内嵌图标 `checkedIcon` / `uncheckedIcon`；此模式下 thumb 颜色染图标，未配置时图标色随轨道背景亮度自适应（hex/rgb 可解析时浅轨道深图标、深轨道白图标），显式 thumb 色优先。

### Fixed

- `GSwitch` 竖排轨道沿用横向行向 flex 布局导致圆点静止位被交叉轴居中（关态悬在轨道中部而非贴顶、开态向下溢出）：竖排时轨道改列向排列，圆点关态贴顶、开态贴底，位移口径与横向一致。
- `GSwitch` 图标滑块关态默认灰图标在深色自定义轨道（如 `uncheckedColor="#475569"`）上对比度不足不可见：默认图标色改为随轨道背景亮度自适应。
- `GSwitch` 侧标签点击经 `<label>` 激活行为重复触发切换：侧标签移出内层 label，默认插槽移至最末（横向最右/竖向最下）并保留点击翻转。

## [0.16.3] - 2026-12-25

### Fixed

- `GCodeEditor` CRLF 双坐标系错位：浏览器会把 `textarea.value` 的 `\r\n` 归一化为 `\n`，选区偏移（LF 坐标）与内部文本（含 CRLF）每前置一行差 1 字符，导致 CRLF 报文里「背景高亮」落点整体前移（选中 `X-Demo-Plugin: demo` 高亮到上一行尾部），复制/剪切/编码转换/大小写/二维码/选区内搜索范围等同源偏移功能同样错位。新增 `codeEditor/eolCoords.ts` 双向换算，统一接入选区读取、选区回写、搜索跳转、活动行与 Tab 兜底链路。
- `GCodeEditor` 在 CRLF 文档中输入时整篇行尾被静默改写为 LF：`applyFoldedViewEdit` 此前直接 diff textarea 的 LF 文本与视图 CRLF 文本，公共前缀在首个 `\r` 处断裂。改由 `applyTaViewEdit` 在 TA(LF) 空间 diff、边界换算回视图坐标后拼接，既有 `\r\n` 全部保留。
- `GCodeEditor` CRLF 文档下 Vue 重渲染反复重写 `textarea.value` 摧毁选区：`CodeEditorPane` 的 `:value` 绑定改为预归一化的 LF 文本（与浏览器归一后内容一致），`patchDOMProp` 不再因值不等触发回写；搜索跳转/替换的 `setSelectionRange` 不再被随后的渲染冲掉。
- `GHttpMessagePanel` 查找替换在 raw 视图直接用 textarea LF 选区偏移切片含 CRLF 的 `contentText`，替换落点随前置行数偏移：经共享 `httpUtils/eolOffsets.ts`（`lfOffsetToContent` / `contentOffsetToLf`，自 `useHttpPanelAnnotations` 收口）换算回内容坐标系。

## [0.16.2] - 2026-12-25

### Fixed

- 软换行折行时逐行复制按钮垂直位置回归首行：`.g-http-view__copy` 纵向锚点由 `top: 50%`（按拉伸后的行号槽居中，长行折行时掉到折行块中部）改为 `calc(var(--g-http-line-height) / 2)`，与书签旗标同款首行锚定，始终与行号同高。

## [0.16.1] - 2026-12-25

### Changed

- 逐行复制按钮移回行号槽（撤回 0.16.0 的行尾右缘化）：`GHttpLineGutter` 恢复内置复制按钮（`copyable` prop / `copied` 事件），`GHttpRawView` / `GHttpPrettyView` 恢复经行号槽复制；`GHttpHexView` / `BinaryGrid` 恢复偏移/地址列内悬停复制按钮（行悬停时行号淡出、按钮淡入覆盖原位）。`GHttpRowCopyButton` 组件删除。

## [0.16.0] - 2026-12-25

### Added

- `GHttpMessageViewer` / `GHttpMessagePanel` 新增 `prettyReadonly` prop：可编辑场景下美化视图始终以只读树形渲染（折叠条/低价值头/时间本地化全部可用），编辑操作走原始视图；此前 `editable=true` 时美化视图整体退化为原始编辑器。
- 新增共享组件 `GHttpRowCopyButton`：逐行复制按钮自带定位样式（`position: sticky; right: 2px; margin-left: auto`），短行贴行尾、长行钉横向滚动视口右缘，支持 `testid` prop 与 `g-http-view__copy--done` 完成态类名。

### Changed

- 逐行复制按钮从行号槽迁移到报文行尾右缘：`GHttpRawView` / `GHttpPrettyView` / `GHttpHexView` / `BinaryGrid` 四视图统一在行模板尾部插入 `GHttpRowCopyButton`，不再遮挡行号与书签图标；`GHttpLineGutter` 移除内置复制按钮及 `copyable` prop / `copied` 事件（该组件为查看器内部件）。hex 视图单元格为绝对定位排布，按钮改用行容器 `position: relative` + 按钮 absolute 右缘定位。
- `GTable` 默认行显式铺设不透明白底，与斑马行/选中行/悬停行统一渲染路径（规避 WebKitGTK 透明背景文本灰度抗锯齿观感加粗）。

### Fixed

- 行号书签图标与数字光学对齐：图标尺寸 11→10px，纵向偏移 `translateY(calc(-50% - 1px))` 补偿数字无下伸部的光学中心。
- 软换行折行时书签旗标不再落到行号下方：`.g-http-view__gutter-flag` 定位由 `top: 50%` 改为 `top: calc(var(--g-http-line-height) / 2)`，始终对齐首行行号（折行拉伸行高场景实测中心差 1px）。

## [0.15.0] - 2026-12-24

### Added

- 报文查看器选区高亮标记分级持久化：`HttpHighlightRange` 新增 `persist`（永久标记，宿主持久化）与 `view`（创建时所在视图）字段；选区色板新增「永久标记」开关（默认一次性，选择在会话内记忆）；面板按 `resolvedView` 过滤渲染标记（无 `view` 旧数据全文本视图兼容显示），叠盖替换只在同视图内进行（raw/pretty 坐标系不同源）。
- 行号书签注释同款分级：`CodeEditorBookmark` 新增 `persist`/`view` 字段，书签身份升级为「行号 + 视图」复合键（无 `view` 旧数据任意视图兼容匹配/替换/删除），规避美化视图正文重排后行号与原始视图不同源的错行问题；备注弹窗新增同款「永久标记」开关，与选区色板共享会话级选择记忆。

### Fixed

- 美化视图编辑态高亮范围坐标换算基准由原始报文改为美化展示文本（`displayText`），修复正文选区高亮偏移 +2 字符（漏前 2 字符、多吞行尾）的问题：面板级换算原先按原始报文（`\r\n\r\n` 分隔、正文单行）走查，与 textarea 实际承载的美化文本（`\n\n` 分隔、正文多行）在头体分隔处差 2 个 CR。

## [0.14.3] - 2026-12-24

## [0.14.3] - 2026-12-24

### Fixed

- `GHttpRawView` 编辑态透明 textarea 不再覆盖报文尾部空白区：非软换行模式移除 `min-height: 100%`（高度恒等于内容），软换行模式填充区移出叠层网格、`.g-http-view__wrap-stack` 改为内容高度，修复 WebKit 内核（Tauri 桌面端）从报文拖选到尾部空白区时整段选区丢失的问题；`.g-http-view__plain` 改为 flex 纵向布局承载填充区，填充区点击聚焦编辑器并将光标置于文末。

## [0.14.2] - 2026-12-24

### Fixed

- 报文视图行高统一对齐 `--g-http-line-height`：`.g-http-view__row` / `.g-http-view__line` 的 `min-height` 由硬编码 20px 改为跟随变量，`.g-http-view__editor` 显式设置同名 `line-height`，修复自定义行高（如 13px 字体 × 1.4 = 18px）下渲染行 20px、编辑层 18px 网格错位导致的拖选错行、最后一行难以选中的问题。
- `.g-http-view__gutter` 增加 `align-self: stretch`，行号槽背景铺满整行高度，消除行号列逐行断开出现的分割条纹。

## [0.14.1] - 2026-12-24

### Fixed

- 清理 6 处未使用声明（`GHttpMessagePanel` 未用导入与类型、`GHttpRawView` / `useEditorBookmarks` 未用导入、`GTooltip` 未用函数、`CodeEditorHighlight` / `ScreenshotStageOverlays` 模板未用循环变量），修复宿主应用以 `noUnusedLocals` / `noUnusedParameters` 严格度类型检查本包源码时报 TS6133/TS6196 的问题；库自身行为无变化。

## [0.14.0] - 2026-12-24

### Added

- 新组件 `GBinaryEditor`（展示分包，简化版 010 Editor 风格二进制编辑查看器，零新增第三方依赖）：
  - 文档抽象：`MemoryBinaryDocument` / `SourceBinaryDocument`（懒加载接口预留）与 `BinaryUndoStack` 撤销栈；覆写 + 块操作（禁插入删除、不改长度），统一文档类型 + `v-model` 便捷入口。
  - 数据检查器面板：LE/BE 实时解析 Binary / Char / Int8–UInt64 / Float32 / Float64 / Unix Time32 / UTF-8 / UTF-16；字节搜索（hex / 文本）、跳转、哈希（全量 / 选区 / 错误区）。
  - 显示与交互：每行字节数配置、十六进制 / 十进制地址、小地图、虚拟滚动、高亮与书签、状态栏、键盘导航、复制粘贴（`useBinaryClipboard`）；新增 `ui.binaryEditor.*` zh-CN / en-US 词条。
  - 导出工具与类型：`BinaryDocument`、`BinaryDataSource`、`BinaryByteRange`、`BinaryEditRegion`、`BinaryChangePatch`、`BinaryChangeEvent`、`BinaryEditorProps`、`BinaryHighlightRange`、`BinaryBookmark`、`BinarySearchQuery` 等；展示分包 barrel 导出 `GBinaryEditor`。
- showcase：GCodeEditor / GHttpMessageViewer / GScreenshotAnnotator 演示按特性拆细（24 / 19 / 21 节，全特性覆盖 + 由简入繁，每节 keywords）+ 新增 `GlobalSearch` 全站搜索与组件页页内特性过滤；ApiReference 渲染器升级（递归嵌套列表、有序列表、标题行内 code、表头 `scope=col`）；`doc/参考/展示.md` 拆为 报文 / 标注 / 二进制 三个专题页，参考页取值枚举统一二级无序列表，API 参考排版定稿（PrimeVue 基底 + 满宽对齐 + 间距分层 + 圆点分级）。

### Fixed

- `GCodeEditor` `useEditorSettings` 初始 `lineHeight` 补 8~120 钳制（与 `setLineHeight` 同一口径，非法值回退 20），消除初始值与运行时钳制不一致。

## [0.13.0] - 2026-12-23

### Added

- 新组件 `GScreenshotAnnotator`（展示分包，可内嵌 / 放入 `GModal` / 宿主服务接管；零新增第三方依赖）：
  - 12 种标注工具：选择编辑、方框 / 圆框、箭头 / 直线、自由画笔、荧光笔、马赛克、涂黑、文字、序号、橡皮擦、局部放大镜；撤销 / 重做（`Ctrl/Cmd+Z`、`Ctrl/Cmd+Shift+Z`、`Ctrl+Y`）、平铺水印面板、另存 PNG 与复制剪贴板（`services.saveBlob` / `copyBlob` 宿主接管）。
  - 全量对象选择与编辑：选择工具点选任意对象显示选中框与控制点，拖动移动、控制点缩放、箭头/折线拖起终点改路径、选项栏按对象类型实时改属性（不污染新绘制默认样式，连续调整合并单步撤销）、`Delete`/`Backspace` 删除、双击文字/序号改内容、撤销重做后仍可再选中编辑；选中框仅绘制在显示画布，不进入导出。
  - 箭头/折线：双向箭头新增独立起点端头（`startHead?` / `arrowStartHead?`，缺省跟随 `head`）；折线改为按住拖到终点松开即完成的正交两折圆角折线（横拖横-竖-横、竖拖竖-横-竖，拐点取主导轴中点，`arcTo` 圆角并按相邻半段长钳制半径）。
  - 荧光笔：6 色荧光色板（黄/绿/粉/蓝/橙/紫）+ 自定义颜色，粗细 4–48px（默认 18px）；半透明 `globalAlpha=0.45` + `multiply` 正片叠底让底图文字透出、重叠笔画自然加深，圆头宽笔触、单击圆点；独立 `highlighter` 对象可选中编辑。
  - 水印密度滑块（联动 `gapX/gapY`，保留中文水平/垂直间距数值微调）。
  - 缩放与视图：25%–400% 档位（± 步进 / 百分比下拉 / `Ctrl·Cmd+滚轮` 围绕光标缩放并保持锚点）、整图 contain「适应窗口」、1:1 原始尺寸、一键回到中心；顶部/左侧像素标尺（随缩放与滚动同步、指针与活动参考线标记）；参考线从对应标尺拖出（左侧竖标尺→竖向参考线 `axis='x'`，顶部横标尺→横向参考线 `axis='y'`），可拖动移动、拖回标尺/拖出画布删除、双击删除、Esc 取消；绘制/拖拽/缩放/端点吸附画布边缘与中线、其他对象边缘与中线、参考线（阈值 6 屏幕像素），显示粉色对齐线与中文标签（工具条开关 + 按住 Alt 临时禁用）；右下角可折叠悬浮小地图（缩略底图 + 标注 + 视口框，点击/拖动跳转）。
  - 新增类型导出 `ScreenshotTool`、`ScreenshotShape`、`ScreenshotStyleOptions`、`ScreenshotWatermark`、`ScreenshotServices`、`ScreenshotSavePayload`、`ScreenshotAnnotatorProps`、`HIGHLIGHTER_SWATCHES` 等，及 `ui.screenshotAnnotator.*` zh-CN / en-US 词条。
- `GHttpMessageViewer` 选区高亮与行号注释：
  - 在 `raw` / `pretty` 视图选中可打印文本弹出高亮色板（6 普通色 + 6 荧光色 + 自定义颜色 + 清除当前/全部），`hex` 视图自动禁用；新增 `highlights`（`v-model:highlights`，按 `request`/`response` 侧隔离的 `HttpViewerHighlights`）与 `highlightable`（默认 `true`），支持受控与非受控。
  - 点击行号槽打开与 `GCodeEditor` 同款书签注释编辑与悬停提示（复用 `CodeEditorBookmarkNote` / `CodeEditorBookmarkTooltip`），新增 `bookmarks`（`v-model:bookmarks`，`HttpViewerBookmarks`）、`bookmarkable`（默认 `true`）、`bookmarkIcon` / `bookmarkColor`；保留行号悬停复制按钮（`copy-line`）。
- `GHttpMessageViewer` 自绘 Canvas 截图与导出：
  - 工具条统一截图入口相机按钮（`data-testid="screenshot-menu-btn"`）展开紧凑竖向下拉菜单（`data-testid="screenshot-menu"`，图标 + 短文案：当前可视区 / 请求报文 / 响应报文 / 左右拼接 / 上下拼接 / 完整长图；单面板仅显示 2 项）；支持 6 种范围自绘（左右拼接等宽等高、上下拼接严格等宽、完整长图分块拼接，画布边长超 16384 自动等比缩放，零屏幕授权弹窗）。
  - 内置标注弹窗（`GHttpScreenshotHost` + `GScreenshotAnnotator`，默认 `GModal size="xlarge"` 可最大化/还原、拖动、右下角缩放，跨关闭重开保持最大化）；导出菜单 `visiblePng` / `fullPng` 打开标注弹窗、`copyVisible` / `copyFull` 直接复制 PNG（`builtinScreenshot` 默认 `true`，设 `false` 退回仅 emit `export`）；新增 `screenshotServices` / `screenshotWatermark` / `screenshotFilename` props、`update:highlights` / `update:bookmarks` / `screenshot-copied` emits 与 `openScreenshot(scope?, mode?)` / `captureScreenshot(scope?, mode?)` 实例方法。
- 工具条菜单统一增强：发送到 / 布局切换菜单项改为「图标 + 文案」（布局切换复用 `dd-layout-tabs` / `dd-layout-column` / `dd-layout-row`，新增 `DdLayoutTabs` 导出；发送目标未传 `icon` 时按 id 回退 `dd-decoder` / `dd-comparer`，其余回退 `DdSend`）；截图范围图标 `HttpScope*Icon` 纯内联 SVG。
- `GDropdown` 新增 `Expose: close()` 编程式关闭方法；`GModal` 新增 `persistMaximize` prop 与 `data-testid="modal-maximize"`。

### Changed

- 工具条下拉菜单整体紧凑化：`.g-http-toolbar__menu` 自适应内容宽度并覆盖 `GDropdown` 默认 `min-w-[160px]`，菜单项 13px 字号、18px 行高、26px 行高、单行不换行；截图范围短文案与布局/发送到菜单项统一图标 + 文案。
- showcase 新增 `GScreenshotAnnotator` 页面（基础 / 编程式 / 水印服务 / 弹窗模式）与 `GHttpMessageViewer` 标注、截图演示；注册表、`doc/参考/展示.md`、`doc/参考/反馈.md`、`doc/llms.txt` 同步。

### Fixed

- 截图范围菜单与导出菜单在点击菜单项后主动收起 `GDropdown`，避免其 `z-[2500]` 浮层残留在新打开的 `GModal` 之上；`GHttpMessagePanel` 独立承载 `position: relative` 与 `--gce-*` 变量（`GHttpMessagePanel.vars.css`），保证书签悬停提示相对报文面板精确对齐。
- 选中对象拖拽手势改为基于按下时图像坐标 + 指针 client 位移换算，避免选中时选项栏高度变化引起画布位移导致的误拖。

## [0.12.0] - 2026-12-23

### Added

- `GCodeEditor` 二阶段增强（无新增第三方依赖）：
  - 代码折叠：`foldable` 支持 JSON、JS/TS、Go/Golang、XML 及其别名，折叠只改视图不改原始文本，搜索命中折叠区自动展开定位；提供 `collapseAllFolds` / `expandAllFolds` 实例方法。
  - 同文档分屏对照：`splitLayout`（horizontal 左右 / vertical 上下 / off）、`splitScrollMode`（linked 双向联动 / independent 独立 / locked 参考屏锁定）、`splitRatio` 占比（默认 0.5，`v-model:splitRatio`），6px 分隔条鼠标拖动实时调整（钳制 0.15~0.85、悬停/拖动高亮、`col-resize`/`row-resize` 光标、拖拽期间锁定全局文本选中）、双击复位 50:50、方向键微调（5%，Shift 10%）；`splitLockIcon` / `splitUnlockIcon` / `splitLockTooltip` / `splitUnlockTooltip` 可配；两窗格共享同一文档，上下分屏容器总高沿用 480px 规则；emit `update:splitLayout` / `update:splitScrollMode` / `update:splitRatio`。
  - Hex 与大小写转换：右键「编码转换 → Hex 编码 / Unhex 解码」（按 `hexFormat` 前缀/分隔符/大小写 + 5 个固定预设），「大小写转换」转大写/转小写/首字母大写/反转大小写（作用于选区）；快捷键 `CodeEditorShortcuts` 新增 `toUpperCase` / `toLowerCase`（默认 `Mod+Shift+U` / `Mod+Shift+L`）。
  - 多标签编辑：`multiTab` 开关（传入 `tabs` 自动开启），`v-model:tabs` / `v-model:activeTabId`，双击标签重命名，标签数硬上限 5（超限 emit `error`），`addTab` 实例方法；`Ctrl+F` 查找勾选「所有标签」跨标签过滤，支持一次性全部替换；emit `update:tabs` / `update:activeTabId`。
  - 文件打开与另存：`openEncoding`（UTF-8/UTF-16LE/UTF-8 BOM/GBK/Latin-1 读取，BOM 优先于所选编码）与 `saveEncoding`（UTF-8/UTF-8 BOM/UTF-16LE/UTF-16BE/Latin-1，不支持 GBK 写出），工具栏导入/另存与编码下拉；emit `open-file`（名称/内容/编码）与 `save-as`（含编码与字节数组 `bytes`）。
  - 新增类型导出：`CodeEditorSplitLayout`、`CodeEditorSplitScrollMode`、`CodeEditorHexFormat`、`CodeEditorFileEncoding`、`CodeEditorOpenEncoding`、`CodeEditorTab`。
- `GTooltip` 富内容增强：新增 `icon`（dd-* / fas: / ri- 图标名或 Vue 组件）、`title`、`body`（与插槽同名）、`textColor`、`backgroundColor`、`foregroundColor`（图标与标题强调色）、`fontSize`，`duration`（毫秒自动消失或 `'persistent'` 持续显示）、`hideDelay`（移出后延迟关闭）、`transitionDuration`（淡入淡出时长）；原 `content` 与插槽用法完全兼容。
- `GHttpMessageViewer` 报文替换与显示增强：
  - 底部替换行：全文/选区范围替换，正则 `$1` 展开与关键词字面量两种模式，替换上一个/下一个/当前/全部，替换后直接回写报文并 emit `update:request` / `update:response`；搜索与替换共用 `opt-whole-word` 全词开关；emit `replace`。
  - Pretty 非编辑视图：Header/Body 整体折叠（默认均伸展）、低价值头隐藏计数（`headerViewOptions.extraNoiseHeaders` 追加去重、`defaultNoiseHeaders` 覆盖）、Header 时间本地化显示（默认关闭、格式可配、仅改显示不改数据，raw/hex 与报文数据原样）。
  - 新增 `GHttpFontSettingsDialog` 字体设置弹窗：工具栏「显示设置」统一下挂字体族/字号档位（存在外部 `font-settings` 插槽时隐藏重复档位），`open-font-settings` 事件透出供宿主接入。

### Changed

- `GCodeEditor` 左右分屏容器补 `min-height`，修复分屏下窗格高度塌缩；其余 0.11.0 既有 props/emits/expose 全部兼容。
- `GHttpMessageViewer` 搜索栏输入框与替换输入框统一 24px 等高、图标缩小，替换输入框左侧与搜索输入框左对齐；`.g-http-search-bar__replace-input` 行内 `margin-left` 保证极窄栏折行仍对齐。
- showcase 新增「GCodeEditorEnhance（折叠/分屏/Hex/多标签/编码）」「GTooltipRich」「ReplaceHeader」演示；注册表 `code-editor` / `http-message-viewer` / `tooltip` 说明同步；文档 `doc/参考/表单.md`、`doc/参考/反馈.md`、`doc/参考/展示.md` 同步。

## [0.11.0] - 2026-12-23

### Added

- `GCodeEditor` 全功能编辑器升级（无新增第三方依赖，textarea 透明叠层 + 自研高亮渲染层）：
  - 语法高亮支持 `css/js/html/vue/vue3/go/golang/python/py/json/xml` 与 HTTP 报文（请求行/状态行、请求/响应头、续行、空行、按 `Content-Type` 或嗅探复用 JSON/HTML/XML/CSS/JS 正文分词；别名 `http-message`）。
  - 右侧 Minimap：SVG 缩略图按高亮 token 着色并带行形状底条；仅 `scrollHeight > clientHeight` 时显示视口滑块，支持点击滑块外区域居中跳转、滑块内按住拖动保持抓取偏移；无溢出时隐藏滑块、顶部对齐、默认光标且不响应拖动；桌面 62px / ≤640px 42px。
  - 工具栏与显示：撤销/重做、复制全部、粘贴、导入、导出、查找、软换行、不可打印字符（`·`/`→`/`↵`）、显示设置浮层（字体族/字号/行高/Tab 宽度/标尺列）；`Ctrl+滚轮` 与 `Ctrl+Shift+±` 缩放字号并联动行高；标尺列、`fill`/密度/深色主题。
  - 查找替换：底部浮层面板（查找/选项/替换），大小写敏感、全词、正则、选区内（捕获选区范围，无选区提示并禁用替换）、上下/左右方向键导航（`searchNavigation` 可配）、上一项/下一项、替换当前/全部替换（支持 `$1`/`$&`/`$$`/`$<name>`）、匹配高亮与当前项强调、收起/展开、图钉固定、`searchAutoHide` 悬停展开动效与提示。
  - 快捷键体系：`CodeEditorShortcuts` 扩展 `moveLineUp`/`moveLineDown`（默认 `Mod+ArrowUp/Down`，移动当前行或选区覆盖多行并映射选区/光标）、`deleteLine`（默认 `Mod+D`，删除当前行或选中行）、`zoomIn`/`zoomOut`（默认 `Mod+Shift+=` / `Mod+Shift+-`），与既有 `undo`/`redo`/`search`/`replace` 统一可配置。
  - 右键菜单：默认撤销/重做、剪切/复制/粘贴/全选、编码转换（Base64/URL 编解码，含异常提示）、背景高亮（6 色 + 取消高亮）、生成二维码；支持 `contextMenu` 完全替换与 `contextMenuExtra` 追加，`CodeEditorMenuItem` 递归子菜单最多 5 级，自动视口翻转/平移；`icon` 新增 `palette`。
  - 二维码弹窗：自研 SVG 二维码（纠错等级 M、字节模式、版本 1–40），选中文本最多 256 字符，超限/空/编码失败弹窗提示。
  - 行号与标记：行号列收窄（最小 26px）；悬停行号复制整行；标记支持 7 种图标（`flag/pin/hash/dot/check/warning/note`）与颜色预设，`bookmarkIcon`/`bookmarkColor` 全局配置及单标记 `icon`/`color` 覆盖；编辑浮层可选择图标/颜色/注释；悬停或聚焦已标记图标显示行标题 + 注释内容 + 「点击编辑标记/点击添加注释」提示。
  - 选中文本背景高亮：`CodeEditorHighlightRange` 与 `highlights`（`v-model:highlights`），右键“背景高亮”施加 6 种预设色块、覆盖重叠区或取消；跨行/软换行/不可打印字符渲染，浅/深主题使用 `--gce-hl-*` 半透明变量；插入/删除/替换时按公共前后缀自动平移/收缩/移除范围。
  - 其他：`copy`/`import`/`export`/`error`/`update:highlights` 等事件；`CodeEditorProps`、`CodeEditorLanguage`、`CodeEditorBookmark`、`CodeEditorBookmarkIcon`、`CodeEditorHighlightRange`、`CodeEditorShortcuts`、`CodeEditorMenuItem`、`CodeEditorMenuContext`、`CodeEditorMenuApi` 类型导出；`ui.codeEditor.*` zh-CN / en-US 词条。

### Changed

- `GCodeEditor` 保留全部原有 props/emits/expose 兼容；默认显示工具栏；行号面板由 40px 收窄；组件依赖宿主注入 `vue-i18n`（与表单其他组件一致）。
- showcase `GCodeEditor` 页面升级为 9 语言示例（含 HTTP 报文）、Minimap/标尺/标记图标颜色/搜索自动隐藏等控制，并新增「自定义右键菜单与标记」示例；`code-editor` 注册表说明同步。
- 文档同步更新 `doc/参考/表单.md`、`doc/使用教程/人类/L3-进阶与FAQ.md` 与 README 代码编辑器章节。

## [0.10.8] - 2026-12-23

### Added

- `GDataTable` / `GTable` 新增 `dragCursor` 表级拖拽提示光标配置（默认 `move` 四向箭头，可配 `grab` / `grabbing` 手形、`pointer` / `all-scroll` / `default` 或任意合法 CSS cursor 字符串；空值回退 `move`），统一作用于 GDataTable 可拖列头、行拖拽手柄、选中整行/选中整列可拖单元格与 GTable 可拖列头。
- 依赖升级 `dingdong-icons ^0.6.0`：新增 `dd-expand-diagonal` / `dd-collapse-diagonal` 一对对角展开/收起图标（线性 + 实心，共 367 个图标）。
- showcase 演示图片本地免费开源化：新增 `showcase/public/images/`（products 30 / avatars 10 / scenes 12，共 52 张压缩 webp）及 `README.md` 来源与许可清单（Wikimedia Commons CC0/PD/CC BY/CC BY-SA + Lorem Picsum/Unsplash License）；DataTable / DataView / OrderList / PickList / Timeline / OrganizationChart / GAvatar / PaginatorImages 演示的纯色/渐变占位图全部替换为真实商品图、真人头像与实景图。

### Changed

- showcase 示例卡片代码区高度缩放按钮改为单图标占位随状态切换（`DdExpandDiagonal` ↔ `DdCollapseDiagonal`，`title` / `aria-pressed` 同步）。
- showcase 共享演示数据字段调整：`ProductItem.image`、`CustomerItem.avatar` / `representativeAvatar`、`ActivityFeedItem.avatarImage`、`GalleryItem.image`；移除占位用的 `tone` / `avatarTone` / `initials`。

## [0.10.7] - 2026-12-23

### Added

- `GDataTable` Excel 式选中整行/整列块拖拽：`rowReorderSelection`（选中整行后在任意单元格按住拖动整块调整行序，事件带 `mode:'selection'`、`rowIndexes`、`insertIndex`）；`columnSelectable` + `columnSelection`（`v-model:column-selection`）+ `columnSelectOnContextMenu`（整列高亮；未配置排序的列左键点列头选整列，配置排序的列走右键直接选中或 `column-contextmenu` 自定义菜单；选中列后任意单元格拖动整块换列序，`column-reorder` 带 `mode:'selection'`、`columnIndexes`、`insertIndex`）；暴露 `selectColumn` / `clearColumnSelection`。
- 行拖拽手柄默认图标改为 Bars 三横线 SVG（`cursor: move`），支持 `rowReorderIcon` 类名与新增 `#rowreordericon` 列插槽定制自定义图标；`row-reorder` 手柄列与 `rowReorderSelection` 互斥（先配置先生效，后续互斥配置忽略并 warning）。
- showcase「列操作」新增「行选中拖拽」「列选中拖拽」演示。

### Changed

- 列拖拽重排（`GDataTable` / `GTable`）：可拖表头悬停四向移动光标 `cursor: move`，拖拽按目标列左/右半区 before/after 并显示上下插入指示箭头（替换旧左侧蓝条/绿边样式），相邻原地投放不换序不发事件，冻结列与拖动列自身不接受投放，表头内交互控件起拖不触发；原生拖拽不强制 `effectAllowed`（对齐 PrimeVue 拖拽光标/幽灵）。
- `GPaginator` 上一页/下一页图标改为单色 chevron（对齐 PrimeVue AngleLeft/AngleRight，与首尾双 chevron 一致）；`GSelect` 下拉指示图标改为单色 chevron-down（对齐 PrimeVue Select）。

### Fixed

- `GDataTable` `column-reorder` 的 `dropIndex` 改为移动后的新索引（与 before/after 落点口径一致）。

## [0.10.6] - 2026-12-23

### Fixed

- 行号悬停复制当前行：原始/美化视图在编辑态同样渲染并允许点击行号槽复制按钮（行号槽提升到透明编辑层之上，软换行叠放态同样可用）；十六进制视图行号槽新增悬停复制按钮，复制「地址 + hex + ASCII」当前行。

## [0.10.5] - 2026-12-23

### Fixed

- `GHttpHexView` 列头序号改为两位十六进制（`00`–`0F`），与下方字节列宽度对齐（原 `0`–`F` 一位数看起来对不齐）。

## [0.10.4] - 2026-12-23

### Fixed

- `GHttpPrettyView` / 面板搜索展示：美化视图在报文头与 body 之间保留一个空行（与原始报文及旧实现 `headers\r\n\r\nbody` 一致），编辑态文本同步带空行。

## [0.10.3] - 2026-12-23

### Changed

- `GHttpMessageToolbar`：视图菜单在宿主提供外部 `fontSettings`（并在菜单底部显示「字体设置…」入口）时隐藏内置 12–18px 字号档位，避免与字体设置弹窗的字号/行高/字体族配置重复；未提供 `fontSettings` 的独立使用时保留内置档位。

## [0.10.2] - 2026-12-23

### Fixed

- 报文美化（`GHttpPrettyView` / 面板搜索展示）：HTML 与宽松标记内容在严格 XML 解析失败时按标签边界（`><`）换行降级（`buildMarkupPretty`），不再出现「美化无效果」；编辑态同样展示格式化后的文本。
- 软换行：`wordWrap` 在编辑态同样生效（`GHttpRawView` 编辑态改用 grid 同格叠放的高亮层 + 透明 textarea，自动保持换行行高与列宽对齐；非编辑态修复 `.g-http-view__rows` 的 `max-content` 最小宽导致的不换行）。

## [0.10.1] - 2026-12-23

### Fixed

- `GHttpHexView` 小地图：内容块改为按真实行数占总高（每行 1px，下限 24px；仅长报文压缩铺满整列），短报文不再把少量行拉伸成整列密集条纹；视口滑块改为在内容块内按可见比例定位（短报文完整包住内容块、可见可辨），拖拽定位与内容块一致。新增 `minimapContentHeight` 与对应单测。

## [0.10.0] - 2026-12-22

### Added

- 回迁主应用已在生产使用的组件能力：`GSelect` 自绘 Teleport 弹层/翻转定位/键盘导航（修复 WebKitGTK 原生 select 点击即收）；`GModal` 恢复 `draggable / resizable / maximizable / zIndex`（显式 zIndex 优先，其余走 `useFeedbackDialog` 弹层栈）；`GTable` 新增 `active-row-key` 持久高亮、受控 `sort-key / sort-order`、`TableColumn.sortValue`、`row-click` 第三参事件与交互控件点击守卫；`GNumberInput` 恢复 `stepOnly`；`GCodeEditor` 恢复 `fill`。
- barrel 导出补齐：`GButtonGroup`、`GSimpleColorPicker`、`GToast`（配合 `dingdong-ui/composables/useToast`）。
- `GHttpMessageViewer / GHttpMessagePanel` 扩展：按侧 `requestView / responseView` 与 `editableRequest / editableResponse`、`activeTab` v-model、`keepAlive`（tabs 布局 v-show 保活）、`extraViews / extraViewsByKind` 动态视图页签、`contextMenu: 'library' | 'none' | 'custom'` 与 `context-menu` 事件、`fontSettings` 与 `open-font-settings`、`sendTargetsByKind`、`Meta.badges` 徽标、`emptyTitle / emptyHint`、`renderServices`、`#banner` 与 `#banner-request / #banner-response` 插槽、`getPanelState` 暴露。
- `GHttpHexView` 升级为完整十六进制视图：列头、地址列、字节选区、单字节编辑、字节搜索与高亮、小地图、虚拟行、字号/行高设置（`content / bytes / editable / showLineNumbers / fontSettings / searchQuery / searchOptions`）。
- `GHttpRenderView` 升级为完整渲染视图：HTML 安全清理预览（移除脚本并提示计数）、图片/音视频/PDF 预览、源码高亮视图、缩放、刷新、新标签打开、另存/复制（`services.saveFile / copyText` 可注入宿主实现）、响应体 gzip 解压（自包含纯 TS 实现）。
- `GHttpPrettyView` 支持 `editable`（复用 raw 高亮编辑层）；`GRadialMenu` 新增 `disabled` 以允许宿主接管右键菜单。

### Changed

- 主题变量化：组件样式中的写死色值改为 `rgb(var(--c-<palette>, r g b))` 浅色 fallback 与 `--g-http-tok-*` 令牌（明暗主题可由消费方通过 `--c-* / --g-http-tok-*` 覆盖），移除 `@media (prefers-color-scheme: dark)` 局部暗块，统一交由 hosts 的 CSS 变量调色板换肤。
- `GHttpMessagePayload` 增加可选 `bytes`（hex 精确字节）；`HttpMessageMeta` 增加 `badges`。

### Fixed

- 清理在消费方 `noUnusedLocals` 下暴露的死声明（DataTable/GTree/HTTP 视图等 16 处），并修复 `GSelect` 派生契约测试与 GPaginator 测试。

## [0.9.1] - 2026-12-20

### Fixed

- 修正 `ddCompatIcons` 配色：迁移自 RemixIcon 的混合图标改用 `ddIconComponent(name, { defaultSize: 24 })` 保留品牌琥珀点缀；16 个纯点缀图标（check/close/plus/minus/expand/collapse/fullscreen 与箭头系列）与成功/警告/错误等语义状态图标继续使用 `ddMonoIconComponent` 单色跟随 `currentColor`。

## [0.9.0] - 2026-12-20

### Changed

- 升级依赖 `dingdong-icons` 至 `^0.5.0`（365 个 `dd-*` 图标 / 10 个分组），同步 `pnpm-lock.yaml`；兼容转发层补齐 `UI / Security / Network / Codec / Widget / Platform` 六组名称清单导出。
- 组件与展示站全量迁移 `@remixicon/vue` 图标为 `dd-*` 单色兼容组件：新增 `src/components/ui/icon/ddCompatIcons.ts`（基于 `ddMonoIconComponent`，点缀色跟随 `currentColor`、未传 `size` 默认 24px 与 RemixIcon 观感一致），`src/` 42 个组件、4 个测试与 `showcase/src` 49 个文件完成替换；`test/icon/ddIcon.spec.ts` 断言同步为十组 365 个。
- `feedbackIconMap` 改用 `dd-*` 单色兼容组件；`fasIconMap` 83/91 条目改为 `dd-*`（其余 8 条与展示站 18 个无等价图标保留 RemixIcon，登记于 `dingdong-icons/docs/icon-gap-list.md`）。

### Added

- `src/components/ui/icon/ddIconNames{Ui,Security,Network,Codec,Widget,Platform}.ts` 分组转发与 `ddIconComponent.ts` 的 `ddMonoIconComponent` / `DdIconComponentOptions` 转发。

## [0.8.0] - 2026-12-19

### Changed

- 图标体系抽离为独立包 [`dingdong-icons`](https://github.com/GitHubNull/dingdong-icons)（`^0.1.0`，随本包 dependencies 自动安装）：`DdIcon`（66 组线性/实心图标）、`ddIconComponent`、`resolveFasIcon`、`feedbackIconMap` 与 `DENSITY_KEY` 统一迁入；`dingdong-ui/components/icon/*`、`DdIcon.vue` 与 `src/utils/fasIconMap.ts` 保留兼容转发，既有导入路径无需改动。
- `dingdong-icons` 在发布前将 SVG 编译为纯 TS 字符串表，不再依赖 Vite `import.meta.glob` / `?raw`，消费方无需为其配置 `optimizeDeps.exclude`。
- 跨包紧凑度上下文改用全局 `Symbol.for('dingdong.density')`，修复预打包与源码模块并存时 `DdIcon` 无法继承外层 `density` 的问题。
- `DdIcon` 点缀色改为 `var(--dd-icon-accent, #f59e0b)`，默认观感不变，支持通过 CSS 变量覆盖。

### Fixed

- 补入 `dd-authz`、`dd-environment`、`dd-pipeline` 三个图标并同步新版 `dd-session` 图形，图标总数由 63 个增至 66 个。
- 补齐 `fas fa-pen` 与 `fas fa-paste` 到 Remix Icon 的映射（`RiPencilLine` / `RiClipboardLine`），消除相关字符串图标渲染空白。

## [0.7.1] - 2026-12-19

### Added

- `GHttpMessageViewer` 原始/美化视图支持悬停行号槽显示复制按钮，点击复制当前行展示文本（含缩进）并显示完成反馈（编辑态下不显示，避免遮挡光标定位）。

### Changed

- `GHttpMessageViewer` 行号槽由固定 56px 改为按行号位数自适应紧凑宽度（`calc(Nch + 1rem)`，常规报文约 29px），填充槽与编辑态左内边距同步对齐。

## [0.7.0] - 2026-12-19

### Added

- 新增 HTTP 报文查看器 `GHttpMessageViewer` 复合组件族（含 `GHttpMessagePanel`、`GHttpRawView`、`GHttpPrettyView`、`GHttpHexView`、`GHttpRenderView`、`GHttpMessageViewTabs`、`GHttpMessageToolbar`、`GHttpMessageTabHeader`、`GHttpMessageSearchBar`、`GHttpCodecResultModal`、`GHttpPathFilterModal`）：
  - HTTP/JSON/XML/HTML/二进制内容嗅探与自动视图匹配；语法高亮、JSON/XML 节点折叠与全展全收、十六进制三列视图、`sandbox=""` iframe 渲染视图。
  - 标签页 / 左右 / 上下布局切换、分栏拖拽占比（`v-model:split`）、标签拖拽或键盘换位（`v-model:tabOrder`）、单面板模式（`panels="request|response"`）。
  - 原始视图报文编辑与 Ctrl+Z / Ctrl+Y 撤销重做（`maxUndoSteps`，默认 5 步，含 IME 守护）。
  - 底部可伸缩搜索栏（点击/悬停展开、图钉固定、`shortcut` 快捷聚焦、`searchDefaults` 默认项、正则/大小写/全词/自动滚动与匹配定位）。
  - 右键环形菜单编解码（Base64 / URL / HTML 实体 / Unicode / Hex 双向）与美化视图 JSONPath / XPath 子集筛选预览。
  - 工具条「发送到」与导出事件（复制/下载内置浏览器兜底，`exportDownload` 可关）。
  - `wheelZoom`（默认 `true`）：Ctrl+滚轮在 12/13/14/16/18px 档位间缩放悬停面板字号，与工具条字号菜单同步。
- 组件展示站新增 `GHttpMessageViewer` 演示页（7 节）。

### Changed

- 报文查看器搜索栏收起态热区由 6px 空白细条扩至 17px（1px 边框 + 12px 提示条 + 4px 底部余量），常态显示「展开搜索栏」图标文字与抓手，悬停高亮预热后展开。

## [0.6.0] - 2026-12-04

### Added

- 全库公共组件支持独立紧凑度 `density`：容器五档（tight / compact / normal / relaxed / loose，瘦皱 / 瘦小 / 健壮 / 丰满 / 丰硕）与功能/图标七档（xxs ~ xxl），沿组件树自动继承（含 Teleport 浮层），未设置且无祖先密度时保持旧外观；普通文字字号不随密度变化。
- `GTable` 补齐真实分页：`paginationMode="local"`（稳定行身份 → 全量排序 → 切片）与 `remote`（不重排不切片，需 `total` + 稳定唯一 `rowKey`），`current` / `pageSize` 各自受控，`page-change` 单次事务只发一次。
- 组件展示站新增「紧凑度」专题（18 节，示例与 `test/examples/` 同源）。

### Changed

- `GDataTable` 纵向滚动（`scrollable` + `scrollHeight`）时表头 sticky 吸附顶边，对齐 PrimeVue。
- `GModal` / `GConfirm` / `GDrawer` 统一接入弹层栈：焦点转移、顶层 ESC 关闭、关闭后焦点恢复与多持有者滚动锁。

### Fixed

- `GDataTable` 冻结行（`frozenValue`）滚动时随内容滚走、未真正置顶：冻结行改为独立 `tbody` 并在纵向滚动时整体 sticky 吸附于表头下方（对齐 PrimeVue），冻结行底色改为不透明避免透出下方滚动内容。
- `GRadio` 受控拒绝变更时恢复组内之前选中项（组注册表提升为模块级，修复多实例下失效）。
- `useToast` 同 id 替换时旧计时器误杀新条目：计时器按 id 管理，dismiss / clear 同步清理。
- `GDataTable` / `GTreeTable` 右键选中在 `contextMenuSelection` 未回写时不生效：内部受控镜像并在右键时同步。
- `GSpeedDial` 动作项原生 `title` 绕过 tooltip 延迟契约：移除 `title` 绑定。
- `GPanel` 无操作区插槽时不再渲染空头部操作容器；`GAccordion` 数字 0 键值的项不再丢失身份；`GAvatar` 更换 `src` 后重置加载失败态；`GProgress` 非法百分比钳制到 0~100。
- 展示站 Tree「受控展开」演示：重复点击同一按钮（展开状态未变化）也追加日志条目导致计数一直上涨，现仅在实际改写展开键集时记录。

## [0.5.0] - 2026-12-02

### Added

- 新增 12 个 PrimeVue v5 复刻组件：`GDataTable`（含 `GColumn` / `GColumnGroup` / `GRow`）、`GTreeTable`、`GTree`、`GPickList`、`GOrderList`、`GOrganizationChart`、`GDataView`、`GVirtualScroller`、`GTimeline`、`GPaginator`、`GSpeedDial`、`GInputTags`。
- 组件展示站新增上述 12 个组件的演示页（162 节，与官方示例 1:1 对齐），并补强交互、可访问性与文档参考页。
- 展示站示例卡新增官方式工具栏：代码收起/展开、代码高度切换（20rem ↔ 50rem）与一键复制。
- 新增本变更日志。

### Changed

- `GTimeline` vertical 对齐语义与 PrimeVue v5 官方一致：`align="left"`（默认）内容位于分隔线右侧、文本左对齐；`align="right"` 反之。
- 展示站右侧「本页目录」改为吸顶锁定；长目录超出视口时在目录区域内跟滚（滚动条隐藏），页面滚到底部导航仍可见。

### Fixed

- `GNumberInput` 步进按钮与输入框重叠、后缀内容（如 `kg`）被按钮遮挡。
- `GFieldset` 在 horizontal / inline 布局下子项垂直方向不对齐（`space-y` 残留 `margin-top`）。
- 展示站 Textarea / GCodeEditor / GFieldset / GVirtualScroller 横向演示未铺满父容器，Timeline 示例未按官方全宽或水平居中。
- 修正导出常量 `VERSION` 与实际发布版本不一致的问题。
