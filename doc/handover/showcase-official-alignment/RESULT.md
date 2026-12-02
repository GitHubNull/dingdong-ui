# RESULT — Showcase 官方演示对齐（2026-12-02）

> 结果文档。规格见 [HANDOVER.md](HANDOVER.md)，逐波进度见 [PROGRESS.md](PROGRESS.md)。

## 1. 完成项

- **12 个组件页 163 条演示**（162 官方节 1:1 + InputTags 额外保留 Grouped），每节一个独立 `.vue` + 注册条目，真实数据、真实交互、代码面板同源（`?raw`）。
- **Showcase 框架**：分组标题（h3 组 / h4 示例）、TOC 三级深度（组 depth 2 / 示例 depth 3）与限高滚动、分组锚点 `slugify(group + title)` 唯一。
- **组件能力补强（含单测与文档）**：

| 能力 | API |
| --- | --- |
| K1 DataTable 行键盘导航 | `keyboardNavigation?: boolean`（默认 true）；↑/↓/Home/End/PageUp/PageDown、Space/Enter 选择、Shift+↑/↓ 区间（单次派发）；虚拟滚动下自动禁用 |
| K2 GTree 键盘导航 | `keyboardNavigation?: boolean`（默认 true）；↑/↓/Home/End、←/→ 折叠展开、Space/Enter 选择 |
| K3 GTreeTable 键盘导航 | `keyboardNavigation?: boolean`（默认 true）；K1 按键 + ←/→ 层级移动、复选框级联 |
| E1 TreeTable `#paginatorcontainer` | scope `{ first, last, page, pageCount, prevPageCallback, nextPageCallback, totalRecords }` |
| E2 DataTable `frozenRow` slot prop | `#body` scope 增加 `frozenRow: boolean` |
| E3 `scrollHeight="flex"` | GDataTable / GTreeTable；`g-datatable--flex` / `g-treetable--flex`，滚动区吃满外层固定高度 |

- **W5 期间修复**：
  - 库缺陷：GColumn 动态 `:style` 列无限刷新（`columnRegistry.ts` 新增 `stabilizeColumnAttrs` 语义相等稳定层；GColumn 套用；新增 `test/display/columnStability.spec.ts` 4 用例）。
  - 演示缺陷：SpeedDial Template `:size="20"` 数字 → `size="20"` 字符串（消除 6 条 Vue prop 类型告警）。
  - 窄屏：ApiReference / ExampleSection 描述 `break-words` 消除长 token 页面横向溢出；示例与预览卡片 `overflow-x-auto` 使宽表在卡内横向滚动。

## 2. 门禁（最终，全部通过）

| 门禁 | 结果 |
| --- | --- |
| `pnpm type-check` | 0 错误 |
| `pnpm test` | 45 个 spec 文件 / 407 用例全绿 |
| `(cd showcase && pnpm build)` | 通过（chunk >500kB 告警为既有项，非本次引入） |
| `pnpm pack --pack-destination tmp` | 成功；产物泄漏 grep（showcase/doc/test/spec）计数 0 |
| `git diff --exit-code pnpm-lock.yaml` | 无变化 |
| 静态巡检 | 163 条注册引用文件全部存在；230 个 demo 文件零孤儿；demo 全部 ≤500 行；12 路由 demo 零外链、零 `Math.random`/`Date.now` |

## 3. 浏览器验收（Chrome DevTools MCP 隔离实例）

**布局巡检**：12 路由 × 4 宽度（1880×1000 / 1440×900 / 768×1024 / 375×812 viewport emulate）。

- 页面级横向溢出：全部 0（375 亦为 0）。
- 裁剪：0（OrderList 的 `truncate` 省略号属设计内截断）。
- console error / warn：全部 0（含 DEV 重复锚点告警）。
- 外部网络请求：0。
- 分组标题与 TOC 三级缩进正确；DataTable/TreeTable 长 TOC 限高可滚动；窄屏宽表在卡片内横向滚动。

**交互验收（真实事件驱动）**：

- K1：聚焦数据行 ↓ 0→1；Space 选中（`aria-selected=true`）；Shift+↓ 区间扩选 1→2。
- E1：Headless 自绘分页器「下一页」→ 第 2 / 10 页。
- E2：冻结行展示「冻结」标签；解锁 → 0 行，再锁定 → 1 行。
- Stateful：点击余额列排序 → sessionStorage 写入 → 刷新后余额列仍升序（`aria-sort="ascending"`）并提示已恢复。
- E3：定高 320px 容器内 `.g-datatable--flex` 滚动区 `overflow: auto`，内容高 1481px 内部滚动。
- 语言切换：English ↔ 中文，演示内 i18n 文案切换、页面稳定无告警。

**截图留档**：`tmp/browser-verify/`（datatable 1440 顶部、datatable 375 顶部、treetable Headless 375）。

## 4. 偏差与等价适配

- InputTags Float Label / Ifta Label / Forms：以 `GFormItem` 布局 + 演示内 scoped 样式 + `GForm`/`GValidation` 等价适配，未新增库组件。
- 官方图片与随机造数：本地确定性替代（首字母色块、渐变卡片、静态类名映射）。
- 演示标题为中文意译（注册表标题不参与 i18n 切换）；组件演示内文案随 `t()` 中英切换。

## 5. 已知问题（未修，记录在案）

- GDataTable 行选择复选框无 `id`/`name`（有 `aria-label`）；Chrome DevTools Issues 面板提示「form field 缺少 id/name」，影响面为 a11y 提示级，本轮未改。

## 6. 未提交 / 未发布声明

- 未 commit、未 push、未打 tag、未发布 npm、未升版本；`pnpm-lock.yaml` 未改动；未改发布链路与凭据。
- 工作区改动等待用户指令后再提交。
