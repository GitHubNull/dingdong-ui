# GTooltip / GCodeEditor / GHttpMessageViewer 功能增强交接

## 范围与目标

在 `0.11.0` 工作区之上一次性交付三个组件增强。交付时已约定**不 commit、不 push、不打 tag、不升版本、不发布 npm**（执行约束），实际已随 `0.12.0` 提交并发布；`package.json` 版本 `0.12.0`，不新增第三方依赖、不改 `pnpm-lock.yaml`。

### 1. GTooltip（已完成）

- 外观：`textColor`、`backgroundColor`、`foregroundColor`（图标与标题强调色）、`fontSize`。
- 时长：`duration` 支持毫秒数自动消失或 `'persistent'` 常驻；`delay`、`hideDelay`、`transitionDuration`。
- 内容：`icon`、`title`、`body`（含同名插槽），保留原 `content` 与默认插槽兼容。

### 2. GCodeEditor

1. **代码折叠**：`foldable`（默认 true）支持 XML、JSON、Go（golang）、JS（含 TS）对象/函数/模块/数组/标签结构展开收缩；只改视图不改写 `modelValue`；搜索命中自动展开；折叠隐藏 `startLine+1..endLine` 行，折叠头尾显示 `⋯`。
2. **同文档分屏**：`splitLayout: 'off' | 'horizontal' | 'vertical'`，双视图共享同一源文档；`splitScrollMode: 'linked' | 'independent' | 'locked'`（双向联动 / 独立 / 锁定参考屏固定、修改屏自由滚动）；`splitLockIcon` / `splitUnlockIcon` / `splitLockTooltip` / `splitUnlockTooltip` 可配。
3. **选中字符串 Hex / Unhex**：并入右键「编码转换」二级菜单；`hexFormat: { prefix, separator, uppercase }` 支持 `0x`/`ff` 前缀、空格/英文逗号/空串分隔与大写 hex；另有固定预设与 Unhex 解码。
4. **英文字母大小写转换**：快捷键默认 `Mod+Shift+U` / `Mod+Shift+L`（`shortcuts.toUpperCase` / `toLowerCase` 可配）+ 右键「大小写转换」菜单（大写/小写/首字母大写/反转大小写），作用于选区。
5. **最多 5 个多标签**：`multiTab`、`v-model:tabs`、`v-model:activeTabId`、`maxTabs`（硬上限 5，超限 emit `error`）；切换/关闭/双击重命名；搜索面板「所有标签」跨标签过滤与单处/全部替换。
6. **文件打开与另存**：`openEncoding`（`utf-8` 默认，另含 `utf-16le`/`utf-8-bom`/`gbk`/`latin1`，BOM 自动优先）与 `saveEncoding`（`utf-8` 默认，另有 `utf-8-bom`/`utf-16le`/`utf-16be`/`latin1`）；打开成功 emit `open-file`（多标签下新建标签），另存 emit `save-as`（含 `bytes`）并触发下载；**不支持 GBK 写出**。

### 3. GHttpMessageViewer

1. **全词匹配开关**：齿轮菜单 `opt-whole-word` 保留，搜索计数与替换共用同一 `SearchOptions`。
2. **搜索匹配替换**：正则替换（`$1` 等捕获组展开）与关键词字面量替换；复用 `opt-case`、`opt-whole-word` 与 `opt-regex`；支持全文（`scope: 'all'`）与选区（`scope: 'selection'`）替换；`replace-prev`（上一个）、`replace-next`（下一个）、`replace-current`（当前）、`replace-all-btn`（全部）。**替换后直接修改当前报文并 emit `update:request` / `update:response`**，不加「应用/重置」按钮。
3. **JSON / XML Body 节点折叠**：Pretty 原有折叠树与 `expand-all` / `collapse-all` 保留。
4. **Header 整体伸展/收缩**：Pretty 非编辑视图工具条 `toggle-header-section`，默认伸展（折叠保留起始行）。
5. **低价值头隐藏/展示**：`headerViewOptions.extraNoiseHeaders` 追加并大小写不敏感自动去重，`defaultNoiseHeaders` 覆盖默认列表，`hideNoiseHeaders` 默认 `false`；只改 Pretty 显示，显示隐藏条数 `hidden-header-count`。
6. **Header 时间本地化**：`localizeDates` 默认关（可切回原始显示），`dateFormat` 默认 `'YYYY-MM-DD HH:mm:ss.SSSS'`（界面 `date-format-input` 可改）；只在 Pretty 非编辑 header 行生效，raw/hex 与数据本身原样；毫秒外精度补零不伪造。
7. **Body 整体伸展/收缩**：`toggle-body-section`，默认伸展，与 JSON/XML 节点折叠独立。

## 关键文件

- 组件与逻辑：`src/components/ui/feedback/GTooltip.vue`、`src/components/ui/form/GCodeEditor.vue` 及 `src/components/ui/form/codeEditor/`、`src/components/ui/display/GHttpMessageViewer.vue`、`GHttpMessagePanel.vue`、`GHttpPrettyView.vue`、`GHttpMessageSearchBar.vue` 及 `httpUtils/httpHeaderView.ts`、`httpUtils/httpReplace.ts`、`composables/useHttpMessageReplace.ts`、`composables/useHttpPanelExtras.ts`。
- 类型与 i18n：`src/components/ui/types/feedback.ts`、`types/form.ts`、`display/httpUtils/httpTypes.ts`、`src/components/ui/display/index.ts`、`src/i18n/messages/{zh-CN,en-US}/ui.json`。
- 测试：`test/feedback/GTooltip*.spec.ts`、`test/form/GCodeEditorEnhance.spec.ts` 等、`test/display/httpHeaderAndReplace.spec.ts`、`test/display/GHttpMessageViewerEnhance.spec.ts`。
- Showcase：`showcase/src/demos/legacy/GTooltipRich.vue`、`GCodeEditorEnhance.vue`、`showcase/src/demos/http-message-viewer/ReplaceHeaderDemo.vue` 及对应 `registry/{tooltip,code-editor,http-message-viewer}.ts`。
- 参考文档：`doc/参考/反馈.md`、`doc/参考/表单.md`、`doc/参考/展示.md`。

## 验收口径

- 门禁：`pnpm type-check` 零错误；`pnpm test` 全绿且只增不减；`pnpm pack --pack-destination tmp` 成功且产物零 `showcase`/`test`/`doc` 泄漏；`cd showcase && pnpm build` 通过；`pnpm-lock.yaml` 无 diff、版本不升、源码与测试单文件 ≤500 行。
- 浏览器：Chrome DevTools MCP 隔离实例（375px 用 viewport emulate），覆盖 GTooltipRich、GCodeEditorEnhance 五个子面板、ReplaceHeaderDemo 两个子面板与低价值头/时间本地化/选区替换交互。
