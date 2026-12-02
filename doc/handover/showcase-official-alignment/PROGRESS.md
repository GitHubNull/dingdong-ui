# PROGRESS — Showcase 官方演示对齐

> 更新于 2026-12-02。状态：✅ 完成 / 🔄 进行中 / ⬜ 未开始。

## W0 基础设施

- ✅ W0-A：`ShowcaseExample.group`、ComponentPage 分组段与 TOC 深度、ExampleSection `headingLevel`/分组锚点、PageToc 缩进与限高滚动。
- ✅ W0-B：`shared/data.ts` 扩展（产品/客户/销售/车辆/文件树/TreeTable 节点/时间线/活动流/标签建议/拨号动作/画廊/类名映射）。
- ✅ W0-C0：`keyboardNavigation.ts`、`useRovingRowKeyboard.ts`、类型声明、`keyboardNavigation.spec.ts`。
- ✅ W0-C1：GDataTable 键盘导航（K1）、`frozenRow` scope（E2）、`scrollHeight="flex"`（E3）。
- ✅ W0-C2：GTree 键盘导航（K2）。
- ✅ W0-C3：GTreeTable 键盘导航（K3）、`#paginatorcontainer`（E1）、`scrollHeight="flex"`（E3）。

## 波次

| 波次 | 组件 | 注册表 | 演示文件 | 备注 |
| --- | --- | --- | --- | --- |
| W1 | GDataTable（54） | ✅ 54 条 / 16 组 | ✅ | 预览示例 = DataTableBasic；Main 移至样例组末尾 |
| W2 | GTree（17） | ✅ 17 条 / 6 组 | ✅ | 旧 TreeSelection/TreeStates 拆散删除 |
| W2 | GTreeTable（32） | ✅ 32 条 / 11 组 | ✅ | 含 Headless 分页（E1） |
| W3 | GDataView（5） | ✅ 5 条 | ✅ | |
| W3 | GOrganizationChart（7） | ✅ 7 条 | ✅ | Selection 拆为 Single/Multiple/Checkbox |
| W3 | GVirtualScroller（6） | ✅ 6 条 | ✅ | |
| W3 | GTimeline（7） | ✅ 7 条 | ✅ | |
| W4 | GPickList（4） | ✅ 4 条 | ✅ | |
| W4 | GOrderList（4） | ✅ 4 条 | ✅ | |
| W4 | GInputTags（14） | ✅ 14 条 / 4 组 | ✅ | 13 官方节 + Grouped；Variants 拆散删除 |
| W4 | GSpeedDial（9） | ✅ 9 条 | ✅ | |
| W4 | GPaginator（4） | ✅ 4 条 | ✅ | |

注册表合计 163 条演示（162 官方节 + InputTags Grouped），静态核对：引用演示文件 163 个全部存在，230 个 demo 文件零孤儿。

## W5 收口

- ✅ 注册表与文件一致性核对；旧合并演示文件（Variants / ResizeModes / TreeSelection / TreeStates / TreeTemplate / OrganizationChartSelection / TimelineActivity / InputTagsChip 等）随拆散删除。
- ✅ `(cd showcase && pnpm build)` 通过（chunk 体积告警为既有项）。
- ✅ 静态巡检：demo 全部 ≤500 行、12 路由 demo 零外链零 `Math.random`/`Date.now`、锚点唯一（DEV 运行时重复锚点告警在浏览器巡检中为 0）。
- ✅ 文档：`doc/组件/<12>.md` 映射表、`doc/参考/数据表格.md` / `树与列表.md` / `导航.md` 新增能力、`doc/llms.txt`、本目录 [RESULT.md](RESULT.md)。
- ✅ 浏览器巡检（Chrome DevTools MCP 隔离实例）：12 路由 × 1880/1440/768/375，详见 RESULT。
- ✅ 全量门禁：`type-check` 0 错误；45 spec / 407 用例全绿；showcase build 通过；pack 零泄漏；lockfile 无变化。

## W5 期间发现并修复

- ✅ **GColumn 动态 `:style` 无限刷新（库缺陷）**：v-for 动态列每次渲染产生新 style 对象引用，表格追踪列属性重渲染 → 槽内容再生成新对象，形成递归更新（`Maximum recursive updates exceeded in <GTreeTable>`）。修复：`columnRegistry.ts` 新增 `stabilizeColumnAttrs`（shallowReactive 副本 + `watchEffect` 语义相等吸收，深度上限 6），GColumn 注册前套用；新增 `test/display/columnStability.spec.ts`（4 用例）。
- ✅ SpeedDial Template 演示 `:size="20"` 数字触发 Vue prop 类型告警 → 改为字符串 `size="20"`。
- ✅ 375 窄屏：API 参考与演示描述中的无空格长 token（斜杠分隔）撑出页面横向溢出 → ApiReference 段落/列表/表格单元与 ExampleSection 描述加 `break-words`。
- ✅ 375 窄屏：宽表在演示卡片 `overflow-hidden` 内被裁剪且不可滚动 → 示例/预览卡片改 `overflow-x-auto`，宽表在卡内横向滚动（官方 Horizontal 语义）。
