# GTreeTable

> 树表格：树形数据 + GColumn 列注册表，复选级联、排序、过滤、根节点分页、冻结列、懒加载、加载态与行键盘导航。源码 `src/components/ui/display/GTreeTable.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/数据表格](../参考/数据表格.md)。

## 设计理念

- **GTree 的树语义 + GDataTable 的表格语义合流**：行 = 扁平化后的树节点（`flatNodes`），展开/收起控制行集合；列能力（sortable/filter/frozen/style）复用 GColumn 注册。
- **服务端友好**：`lazy` + `totalRecords` + `loading/loadingMode` 让远端分页树表直接接管数据流。
- **分页复用 GPaginator**：默认模板与 GPaginator 一致（官方 v5 口径，无页码报告）；`paginatorTemplate` 可覆盖；`#paginatorcontainer` 插槽可完全替换分页器（Headless）。
- **与 PrimeVue 对齐边界**：行为与事件对齐；不克隆皮肤；`columnResizeMode`（fit/expand）与 `scrollHeight="flex"` 同 GDataTable。

## 官方节与演示（showcase 路由 `#/treetable`）

官方 v5 共 32 节，全部 1:1 对应独立演示文件（`showcase/src/demos/treetable/`），按 11 组归档：

| 组 | 官方节 → 演示文件 |
| --- | --- |
| 基础 | Basic → `TreeTableBasic.vue`；Size → `TreeTableSize.vue`；Grid Lines → `TreeTableGridLines.vue` |
| 选择 | Single → `TreeTableSingle.vue`；Multiple → `TreeTableMultiple.vue`；Checkbox → `TreeTableCheckbox.vue`；Keyboard → `TreeTableKeyboard.vue`；Events → `TreeTableSelectionEvents.vue` |
| 排序 | Single Column → `TreeTableSortSingle.vue`；Multiple Columns → `TreeTableSortMultiple.vue`；Presort → `TreeTableSortPresort.vue`；Multiple Presort → `TreeTableSortMultiplePresort.vue`；Removable Sort → `TreeTableSortRemovable.vue` |
| 分页 | Pagination → `TreeTablePagination.vue`；Template → `TreeTablePaginationTemplate.vue`；Headless（`#paginatorcontainer`）→ `TreeTablePaginationHeadless.vue` |
| 滚动 | Vertical → `TreeTableScrollVertical.vue`；Horizontal → `TreeTableScrollHorizontal.vue`；Flexible（`scrollHeight="flex"`）→ `TreeTableScrollFlexible.vue` |
| 冻结 | Frozen Columns → `TreeTableFrozenColumns.vue` |
| 列宽 | Fit Mode → `TreeTableResizeFit.vue`；Expand Mode → `TreeTableResizeExpand.vue` |
| 列操作 | Column Toggle → `TreeTableColumnToggle.vue` |
| 过滤 | Filter → `TreeTableFilter.vue` |
| 数据与状态 | Lazy Load → `TreeTableLazy.vue`；Empty State → `TreeTableEmpty.vue`；Dynamic Columns → `TreeTableDynamicColumns.vue`；Template → `TreeTableTemplate.vue`；Controlled → `TreeTableControlled.vue`；Context Menu → `TreeTableContextMenu.vue` |
| 加载 | Overlay → `TreeTableLoadingOverlay.vue`；Skeleton → `TreeTableLoadingSkeleton.vue` |

## API 速览（详表见参考页）

- Props：`value`、`dataKey`、`expandedKeys/selectionKeys/selectionMode/metaKeySelection`、`rows/first/totalRecords/paginator/paginatorPosition/paginatorTemplate`、`lazy/loading/loadingIcon/loadingMode`、`sortField/sortOrder/multiSortMeta/sortMode/removableSort`、`filters/filterMode`、`resizableColumns/columnResizeMode`、`scrollable/scrollHeight`（含 `'flex'`）、`showGridlines/size/indentation`、`keyboardNavigation`。
- 事件：`update:expandedKeys`、`update:selectionKeys`、`update:sortField/sortOrder`、`update:filters`、`update:first/rows`、`page`、`sort`、`filter`、`node-expand/node-collapse`。
- 插槽：`header`/`footer`、`empty`、`paginatorcontainer`（scope：`{ first, last, page, pageCount, prevPageCallback, nextPageCallback, totalRecords }`）、列插槽（body/editor/expander，经 GColumn）。

## 键盘导航

- 默认开启；`keyboardNavigation=false` 关闭。
- ↑/↓、Home/End、PageUp/PageDown、Space/Enter 与 Shift 区间选择同 GDataTable；另支持 ←/→ 折叠展开与父/子节点移动；checkbox 模式级联同鼠标勾选。
- 根节点分页/排序/过滤后焦点重置。

## 无障碍

- 行/展开器 aria 属性随 GColumn 渲染；复选与 GTree 同语义；键盘焦点环 `:focus-visible`。

## 与 PrimeVue 的差异（既定）

- `paginatorTemplate` 默认继承 GPaginator 官方 v5 口径。
- 已修复：`columnResizeMode` 默认 `fit`（官方默认），冻结列不渲染手柄；多列排序已排序列渲染优先级徽标（对齐官方 Badge）。
- 已补齐（2026-12-02）：`#paginatorcontainer`、`scrollHeight="flex"`、`keyboardNavigation`，Headless 分页为真实演示。
- 不支持：`GColumnGroup` 多级表头、编辑、行展开、行分组、CSV、状态持久化、虚拟滚动、列/行重排（同 PrimeVue TreeTable 边界）。
- 不做：pt 透传、Aura token。
