# GDataTable

> 数据表格：排序、过滤、多选/单选、行展开、单元格/行编辑、冻结行列、分页、虚拟滚动、行分组、CSV 导出、状态持久化与键盘导航一体的重型表格。源码 `src/components/ui/display/`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/数据表格](../参考/数据表格.md)；本文面向 AI 编程代理，讲设计决策、演示入口与已知差异。

## 设计理念

- **列注册表驱动**：表格不自带列配置，`GColumn`/`GColumnGroup` 作为子组件声明式注册列（field/header/sortable/filter/frozen/expander/style），`GRow` 支持多级表头。能力挂在列上，表格只做协调——新增列不改表格代码。
- **受控数据管道**：`value` 是唯一数据源；排序（单/多列 + removable）、过滤（`filters` meta）、分页（`first/rows/totalRecords`）、选择（`selection`）、编辑（`editingRows`）、展开（`expandedRows`/`expandedRowGroups`）全部 v-model 受控，服务端分页/懒加载（`lazy`）可直接接管。
- **与 PrimeVue v5 对齐边界**：对齐行为与完成度（各态、事件、完成度）；不克隆 Aura 皮肤 token/pt 透传；类名用 `g-` BEM；图标用自有方案。
- **性能取舍**：大表走 `virtualScrollerOptions`（itemSize 按需渲染），冻结列用偏移计算（`frozenOffsets`），不做逐行 DOM 监听；键盘导航用 roving tabindex，不渲染额外焦点节点。

## 官方节与演示（showcase 路由 `#/datatable`）

官方 v5 共 54 节，全部 1:1 对应独立演示文件（`showcase/src/demos/datatable/`），按 16 组归档：

| 组 | 官方节 → 演示文件 |
| --- | --- |
| 基础 | Basic → `DataTableBasic.vue`；Size → `DataTableSize.vue`；Grid Lines → `DataTableGridLines.vue`；Striped Rows → `DataTableStripedRows.vue` |
| 选择 | Single → `DataTableSingle.vue`；Multiple → `DataTableMultiple.vue`；Checkbox → `DataTableCheckbox.vue`；Radio → `DataTableRadio.vue`；Keyboard → `DataTableKeyboard.vue`；Events → `DataTableSelectionEvents.vue` |
| 排序 | Single → `DataTableSortSingle.vue`；Multiple → `DataTableSortMultiple.vue`；Presort → `DataTableSortPresort.vue`；Multiple Presort → `DataTableSortMultiplePresort.vue`；Removable → `DataTableSortRemovable.vue` |
| 分页 | Pagination → `DataTablePagination.vue`；Programmatic → `DataTablePaginationProgrammatic.vue` |
| 滚动 | Vertical → `DataTableScrollVertical.vue`；Horizontal → `DataTableScrollHorizontal.vue`；Flexible（`scrollHeight="flex"`）→ `DataTableScrollFlexible.vue` |
| 冻结 | Frozen Columns → `DataTableFrozenColumns.vue`；Frozen Columns Multiple → `DataTableFrozenColumnsMultiple.vue`；Frozen Rows（`frozenRow` slot prop）→ `DataTableFrozenRows.vue` |
| 展开与编辑 | Row Expansion → `DataTableRowExpansion.vue`；Cell → `DataTableCellEdit.vue`；Cell & Selection → `DataTableCellSelectionEdit.vue`；Row → `DataTableRowEdit.vue` |
| 行分组 | Subheader → `DataTableRowGroup.vue`；RowSpan → `DataTableRowSpanGroup.vue`；Expandable → `DataTableExpandableRowGroup.vue` |
| 列宽 | Fit Mode → `DataTableResizeFit.vue`；Expand Mode → `DataTableResizeExpand.vue`；Scrollable → `DataTableResizeScrollable.vue` |
| 列操作 | Column Reorder → `DataTableColumnReorder.vue`；Row Reorder → `DataTableRowReorder.vue`；Column Toggle → `DataTableColumnToggle.vue` |
| 列组 | Column Group Basic → `DataTableColumnGroup.vue`；Filter & Sort → `DataTableColumnGroupFilterSort.vue` |
| 过滤 | Filter Row → `DataTableFilterRow.vue`；Advanced（menu）→ `DataTableFilterMenu.vue` |
| 数据与状态 | Export → `DataTableExport.vue`；Lazy → `DataTableLazy.vue`；Empty State → `DataTableEmpty.vue`；Dynamic Columns → `DataTableDynamicColumns.vue`；Template → `DataTableTemplate.vue`；Conditional Style → `DataTableConditionalStyle.vue`；Context Menu → `DataTableContextMenu.vue`；Stateful → `DataTableStateful.vue` |
| 加载 | Overlay → `DataTableLoadingOverlay.vue`；Skeleton → `DataTableLoadingSkeleton.vue` |
| 虚拟滚动 | Preload → `DataTableVirtualScroll.vue`；Lazy → `DataTableVirtualLazy.vue` |
| 样例 | Advanced → `DataTableMain.vue`；Database Editor → `DataTableDatabaseEditor.vue` |

## API 速览（详表见参考页）

- **高频 props**：`value`、`dataKey`、`selectionMode`、`filters/filterDisplay/globalFilterFields`、`sortField/sortOrder/multiSortMeta/sortMode/removableSort`、`paginator/rows/first/totalRecords/paginatorTemplate`、`scrollable/scrollHeight`（含 `'flex'`）、`frozenValue`、`rowGroupMode/groupRowsBy/expandableRowGroups`、`editMode/editingRows`、`lazy/loading`、`virtualScrollerOptions`、`keyboardNavigation`、`stateStorage/stateKey`、`rowClass`。
- **事件**：`update:selection`、`update:filters`、`update:sortField/sortOrder`、`page`、`sort`、`filter`、`row-expand`、`cell-edit-complete`、`row-edit-save`、`row-contextmenu`、`rowgroup-expand`、`state-save/state-restore` 等。
- **插槽**：`header`/`footer`、`groupheader`/`groupfooter`、`empty`、`loading`、`expansion`、`body`（GColumn 内，scope 含 `frozenRow`）、`editor`（编辑态）。

## 键盘导航

- 默认开启；`keyboardNavigation=false` 关闭；`virtualScrollerOptions` 存在时自动禁用。
- 数据行 roving tabindex：↑/↓ 移动、Home/End 首尾、PageUp/PageDown 按 `rows` 步长、Space/Enter 切换选择；multiple 下 Shift+↑/↓ 区间选择，整体替换并只发一次 `update:selection`/`selection-change`。
- 焦点只落数据行（冻结/分组/展开行排除）；行内输入框/按钮聚焦时行级按键不拦截；翻页/排序/过滤后焦点重置。

## 无障碍

- 表头排序按钮与复选列有 aria 属性；行带 `aria-selected`，键盘焦点环 `:focus-visible`；右键菜单行标记 `aria-selected`；分页器为 `<nav>`、当前页 `aria-current="page"`。
- 响应式结论以真实浏览器为准（happy-dom 不算布局）。

## 与 PrimeVue 的差异（既定）

- 已对齐：`paginatorTemplate` 默认六段序列（无 CurrentPageReport）；`columnResizeMode` 默认 `fit`；多列排序优先级徽标；行编辑（`editMode="row"`）以浅拷贝 + `row-edit-save` 新数据替换；`scrollHeight="flex"`、`keyboardNavigation`、`frozenRow` slot prop。
- 拖拽：列拖拽可拖表头（`cursor: move`、按目标列左/右半区显示插入指示箭头、before/after 落点）；行拖拽手柄默认 Bars 三横线，支持 `rowReorderIcon` / `#rowreordericon` 定制；Excel 式选中整行/整列块拖拽（`rowReorderSelection` / `columnSelectable` / `columnSelectOnContextMenu`，互斥模式先配置先生效）；提示光标 `dragCursor` 表级可配（默认 `move`，可配 `grab`/`grabbing` 或任意合法 CSS cursor 值）。
- 官方 Demo 图片以本地渐变缩略块等价替代。
- 不做：pt 透传、Aura 主题 token、PrimeIcons。
