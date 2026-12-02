# Showcase 官方演示对齐（162 节）

- 日期：2026-12-02
- 状态：已完成（门禁 + 浏览器验收通过，未提交未发布）；结果见 [RESULT.md](RESULT.md)
- 范围：12 个 PrimeVue 复刻组件在 `showcase` 的演示逐节对齐 PrimeVue v5 官方文档（162 节 1:1），每节一个独立可运行演示，真实数据 / 真实交互 / 代码面板同源。
- 关联：[primevue-parity](../primevue-parity/HANDOVER.md)、[primevue-experience-parity](../primevue-experience-parity/HANDOVER.md)。

## 目标与验收

1. 162 官方示例节全覆盖（InputTags 额外保留已有 Grouped）；DataTable 页 54+ 条目。
2. 每节一个 `.vue` 文件 + 一个注册条目；标题为官方节中文意译，`description` 标注官方节名。
3. 1880×1000 / 375×812 无横向溢出、无裁剪；console error/warn 为 0；无外部网络请求。
4. 新增能力（键盘导航 / TreeTable 分页容器插槽 / 冻结行 scope / `scrollHeight="flex"`）含单测与文档。
5. 门禁：`pnpm type-check`、`pnpm test`、`(cd showcase && pnpm build)`、`pnpm pack --pack-destination tmp` 零泄漏、`pnpm-lock.yaml` 无变化。

## 组件能力补强（W0-C，已完成）

| # | 能力 | 落点 |
| --- | --- | --- |
| K1 | DataTable 行键盘导航 | `keyboardNavigation`（默认 true）、`useDataTableKeyboard` + roving tabindex、Shift 区间选择单次派发、虚拟滚动自动禁用 |
| K2 | Tree 节点键盘导航 | `keyboardNavigation`、`useTreeKeyboard`、←/→ 折叠展开父子移动、Space/Enter 选择 |
| K3 | TreeTable 行键盘导航 | `keyboardNavigation`、`useTreeTableKeyboard`、复选框级联 |
| E1 | TreeTable `#paginatorcontainer` | scope `{ first, last, page, pageCount, prevPageCallback, nextPageCallback, totalRecords }` |
| E2 | DataTable `frozenRow` slot prop | `body` 插槽 scope 增加 `frozenRow` |
| E3 | `scrollHeight="flex"` | GDataTable / GTreeTable 弹性高度适配外层固定容器 |

## 波次与文件所有权

| 波次 | 范围 | 状态 |
| --- | --- | --- |
| W0-A | showcase 分组 / TOC 深度 / 目录限高 | 完成 |
| W0-B | `showcase/src/demos/shared/data.ts` 扩展（确定性数据、零外链） | 完成 |
| W0-C | 能力补强 K1/K2/K3/E1/E2/E3 + 单测 | 完成（403 用例全绿） |
| W1 | GDataTable 54 节 | 完成 |
| W2 | GTree 17 + GTreeTable 32 节 | 完成 |
| W3 | DataView 5 + OrgChart 7 + VirtualScroller 6 + Timeline 7 | 完成 |
| W4 | PickList 4 + OrderList 4 + InputTags 13(+Grouped) + SpeedDial 9 + Paginator 4 | 完成 |
| W5 | 注册表一致性、旧文件清理、文档、门禁、浏览器巡检 | 完成 |

规则：演示文件由分轨代理独占创建；注册表（showcase/src/registry/*.ts）由主代理统一维护；代理不改注册表、不删旧文件、不执行构建或提交。

## 偏差与等价适配

- InputTags Float Label / Ifta Label / Forms：官方依赖 GFloatLabel/GIftaLabel 生态组件，本轮以 `GFormItem` 布局 + 演示内 scoped 样式 + `GForm`/`GValidation` 等价适配，不新增库组件。
- 官方图片 / 随机数据：全部本地确定性替代（首字母色块、渐变卡片、静态映射类名），禁 `Math.random`/`Date.now` 造数。
- 官方 CDN 截图不入库；官方 SFC 参照存 `tmp/primevue-ref/`（gitignored）。

## 禁区

- 不 commit / push / tag / 发布 / 升版本（未获用户指令）。
- 不改发布链路、CI、凭据；不新增第三方依赖或改 `pnpm-lock.yaml`；不新增全局 CSS。
- `tmp/` 之外不落临时截图与 demo。
