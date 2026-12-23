import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GDataTable',
  category: '数据',
  route: 'datatable',
  intro: '数据表格：排序、过滤、多选、行展开、单元格编辑、冻结行列、分页、虚拟滚动与行分组一体的重型表格。',
  importCode: `import { GDataTable, GColumn } from 'dingdong-ui'`,
  examples: [
    // ---------- 基础 ----------
    {
      title: '基础表格',
      group: '基础',
      description: '对齐官方 Basic：缩略图 + 名称 / SKU、类目标签、价格、五星评分与库存状态；row-hover 悬停高亮。',
      component: () => import('../demos/datatable/DataTableBasic.vue'),
      code: () => import('../demos/datatable/DataTableBasic.vue?raw')
    },
    {
      title: '尺寸',
      group: '基础',
      description: '对齐官方 Size：small / 默认 / large 三档行高与字号对比。',
      component: () => import('../demos/datatable/DataTableSize.vue'),
      code: () => import('../demos/datatable/DataTableSize.vue?raw')
    },
    {
      title: '网格线',
      group: '基础',
      description: '对齐官方 Grid Lines：show-gridlines 显示单元格边框。',
      component: () => import('../demos/datatable/DataTableGridLines.vue'),
      code: () => import('../demos/datatable/DataTableGridLines.vue?raw')
    },
    {
      title: '斑马纹',
      group: '基础',
      description: '对齐官方 Striped Rows：striped-rows 隔行底色。',
      component: () => import('../demos/datatable/DataTableStripedRows.vue'),
      code: () => import('../demos/datatable/DataTableStripedRows.vue?raw')
    },

    // ---------- 选择 ----------
    {
      title: '单选',
      group: '选择',
      description: '对齐官方 Single：selectionMode="single" 点击行选中（沿用三态排序示例）。',
      component: () => import('../demos/datatable/DataTableSingle.vue'),
      code: () => import('../demos/datatable/DataTableSingle.vue?raw')
    },
    {
      title: '多选',
      group: '选择',
      description: '对齐官方 Multiple：行点击多选，Ctrl / Meta 键切换，已选条数与清除按钮实时回显。',
      component: () => import('../demos/datatable/DataTableMultiple.vue'),
      code: () => import('../demos/datatable/DataTableMultiple.vue?raw')
    },
    {
      title: '复选框',
      group: '选择',
      description: '对齐官方 Checkbox：选择列复选框 + 表头全选 + 已选数量。',
      component: () => import('../demos/datatable/DataTableCheckbox.vue'),
      code: () => import('../demos/datatable/DataTableCheckbox.vue?raw')
    },
    {
      title: '单选按钮',
      group: '选择',
      description: '对齐官方 Radio：selection-mode="single" 的 radio 选择列。',
      component: () => import('../demos/datatable/DataTableRadio.vue'),
      code: () => import('../demos/datatable/DataTableRadio.vue?raw')
    },
    {
      title: '键盘导航',
      group: '选择',
      description: '对齐官方 Keyboard：行 roving tabindex，↑/↓/Home/End/PageUp/PageDown 移动，Space/Enter 切换选择，Shift+↑/↓ 区间选择。',
      component: () => import('../demos/datatable/DataTableKeyboard.vue'),
      code: () => import('../demos/datatable/DataTableKeyboard.vue?raw')
    },
    {
      title: '选择事件',
      group: '选择',
      description: '对齐官方 Events：row-select / row-unselect / select-all-change / selection-change 事件日志。',
      component: () => import('../demos/datatable/DataTableSelectionEvents.vue'),
      code: () => import('../demos/datatable/DataTableSelectionEvents.vue?raw')
    },

    // ---------- 排序 ----------
    {
      title: '单列排序',
      group: '排序',
      description: '对齐官方 Sort Single：多列 sortable，单列升 / 降序切换。',
      component: () => import('../demos/datatable/DataTableSortSingle.vue'),
      code: () => import('../demos/datatable/DataTableSortSingle.vue?raw')
    },
    {
      title: '多列排序',
      group: '排序',
      description: '对齐官方 Sort Multiple：sort-mode="multiple"，Ctrl / Meta 点击追加排序列并显示优先级徽标。',
      component: () => import('../demos/datatable/DataTableSortMultiple.vue'),
      code: () => import('../demos/datatable/DataTableSortMultiple.vue?raw')
    },
    {
      title: '预排序',
      group: '排序',
      description: '对齐官方 Presort：sort-field / sort-order 预设初始排序。',
      component: () => import('../demos/datatable/DataTableSortPresort.vue'),
      code: () => import('../demos/datatable/DataTableSortPresort.vue?raw')
    },
    {
      title: '多列预排序',
      group: '排序',
      description: '对齐官方 Multiple Presort：multi-sort-meta 预设多列排序。',
      component: () => import('../demos/datatable/DataTableSortMultiplePresort.vue'),
      code: () => import('../demos/datatable/DataTableSortMultiplePresort.vue?raw')
    },
    {
      title: '可移除排序',
      group: '排序',
      description: '对齐官方 Removable：removable-sort 第三次点击清除排序。',
      component: () => import('../demos/datatable/DataTableSortRemovable.vue'),
      code: () => import('../demos/datatable/DataTableSortRemovable.vue?raw')
    },

    // ---------- 分页 ----------
    {
      title: '分页',
      group: '分页',
      description: '对齐官方 Pagination：分页器、每页条数下拉、当前页报告，上下双分页器。',
      component: () => import('../demos/datatable/DataTablePagination.vue'),
      code: () => import('../demos/datatable/DataTablePagination.vue?raw')
    },
    {
      title: '编程式翻页',
      group: '分页',
      description: '对齐官方 Programmatic：首 / 上 / 下 / 末页按钮驱动 first，并同步页码信息。',
      component: () => import('../demos/datatable/DataTablePaginationProgrammatic.vue'),
      code: () => import('../demos/datatable/DataTablePaginationProgrammatic.vue?raw')
    },

    // ---------- 滚动 ----------
    {
      title: '纵向滚动',
      group: '滚动',
      description: '对齐官方 Vertical：scrollable + scroll-height 固定表体高度，表头保持在视口。',
      component: () => import('../demos/datatable/DataTableScrollVertical.vue'),
      code: () => import('../demos/datatable/DataTableScrollVertical.vue?raw')
    },
    {
      title: '横向滚动',
      group: '滚动',
      description: '对齐官方 Horizontal：宽表横向滚动。',
      component: () => import('../demos/datatable/DataTableScrollHorizontal.vue'),
      code: () => import('../demos/datatable/DataTableScrollHorizontal.vue?raw')
    },
    {
      title: '弹性滚动',
      group: '滚动',
      description: '对齐官方 Flexible：外层定高容器 + scroll-height="flex"，滚动区吃满剩余空间。',
      component: () => import('../demos/datatable/DataTableScrollFlexible.vue'),
      code: () => import('../demos/datatable/DataTableScrollFlexible.vue?raw')
    },

    // ---------- 冻结 ----------
    {
      title: '冻结列',
      group: '冻结',
      description: '对齐官方 Frozen Columns：前两列 sticky 冻结，横向滚动时保持可见。',
      component: () => import('../demos/datatable/DataTableFrozenColumns.vue'),
      code: () => import('../demos/datatable/DataTableFrozenColumns.vue?raw')
    },
    {
      title: '多列冻结',
      group: '冻结',
      description: '对齐官方 Frozen Columns Multiple：多列冻结并支持右侧冻结列。',
      component: () => import('../demos/datatable/DataTableFrozenColumnsMultiple.vue'),
      code: () => import('../demos/datatable/DataTableFrozenColumnsMultiple.vue?raw')
    },
    {
      title: '冻结行',
      group: '冻结',
      description: '对齐官方 Frozen Rows：frozen-value 固定表头行，冻结行通过 body 插槽 frozenRow 标记样式。',
      component: () => import('../demos/datatable/DataTableFrozenRows.vue'),
      code: () => import('../demos/datatable/DataTableFrozenRows.vue?raw')
    },

    // ---------- 展开与编辑 ----------
    {
      title: '行展开',
      group: '展开与编辑',
      description: '对齐官方 Row Expansion：expander 列 + #expansion 插槽渲染行详情。',
      component: () => import('../demos/datatable/DataTableRowExpansion.vue'),
      code: () => import('../demos/datatable/DataTableRowExpansion.vue?raw')
    },
    {
      title: '单元格编辑',
      group: '展开与编辑',
      description: '对齐官方 Cell：edit-mode="cell" 单元格进入编辑，回车保存 / Esc 取消。',
      component: () => import('../demos/datatable/DataTableCellEdit.vue'),
      code: () => import('../demos/datatable/DataTableCellEdit.vue?raw')
    },
    {
      title: '单元格编辑与选择',
      group: '展开与编辑',
      description: '对齐官方 Cell & Selection：编辑与多选并存。',
      component: () => import('../demos/datatable/DataTableCellSelectionEdit.vue'),
      code: () => import('../demos/datatable/DataTableCellSelectionEdit.vue?raw')
    },
    {
      title: '行编辑',
      group: '展开与编辑',
      description: '对齐官方 Row：edit-mode="row" 整行编辑与保存 / 取消。',
      component: () => import('../demos/datatable/DataTableRowEdit.vue'),
      code: () => import('../demos/datatable/DataTableRowEdit.vue?raw')
    },

    // ---------- 行分组 ----------
    {
      title: '子表头分组',
      group: '行分组',
      description: '对齐官方 Subheader：rowGroupMode="subheader" 分组头插槽自定义。',
      component: () => import('../demos/datatable/DataTableRowGroup.vue'),
      code: () => import('../demos/datatable/DataTableRowGroup.vue?raw')
    },
    {
      title: 'RowSpan 分组',
      group: '行分组',
      description: '对齐官方 RowSpan：row-group-mode="rowspan" 组字段列合并单元格。',
      component: () => import('../demos/datatable/DataTableRowSpanGroup.vue'),
      code: () => import('../demos/datatable/DataTableRowSpanGroup.vue?raw')
    },
    {
      title: '可展开分组',
      group: '行分组',
      description: '对齐官方 Expandable：分组头可点击折叠 / 展开。',
      component: () => import('../demos/datatable/DataTableExpandableRowGroup.vue'),
      code: () => import('../demos/datatable/DataTableExpandableRowGroup.vue?raw')
    },

    // ---------- 列宽 ----------
    {
      title: 'Fit 模式',
      group: '列宽',
      description: '对齐官方 Fit Mode：resizable-columns 拖拽列宽，相邻列此消彼长、表宽不变。',
      component: () => import('../demos/datatable/DataTableResizeFit.vue'),
      code: () => import('../demos/datatable/DataTableResizeFit.vue?raw')
    },
    {
      title: 'Expand 模式',
      group: '列宽',
      description: '对齐官方 Expand Mode：column-resize-mode="expand" 表宽随拖拽伸缩。',
      component: () => import('../demos/datatable/DataTableResizeExpand.vue'),
      code: () => import('../demos/datatable/DataTableResizeExpand.vue?raw')
    },
    {
      title: '滚动列宽',
      group: '列宽',
      description: '对齐官方 Scrollable：scrollable 表格中的列宽拖拽。',
      component: () => import('../demos/datatable/DataTableResizeScrollable.vue'),
      code: () => import('../demos/datatable/DataTableResizeScrollable.vue?raw')
    },

    // ---------- 列操作 ----------
    {
      title: '列拖拽',
      group: '列操作',
      description: '对齐官方 Column Reorder：reorderable-columns 拖拽列头换位。',
      component: () => import('../demos/datatable/DataTableColumnReorder.vue'),
      code: () => import('../demos/datatable/DataTableColumnReorder.vue?raw')
    },
    {
      title: '行拖拽',
      group: '列操作',
      description: '对齐官方 Row Reorder：row-reorder 拖拽手柄调整行顺序（默认三横线图标，可定制）。',
      component: () => import('../demos/datatable/DataTableRowReorder.vue'),
      code: () => import('../demos/datatable/DataTableRowReorder.vue?raw')
    },
    {
      title: '行选中拖拽',
      group: '列操作',
      description: 'Excel 式选中整行拖拽：勾选整行后在任意单元格按住整块调整行顺序（rowReorderSelection）。',
      component: () => import('../demos/datatable/DataTableRowSelectionReorder.vue'),
      code: () => import('../demos/datatable/DataTableRowSelectionReorder.vue?raw')
    },
    {
      title: '列选中拖拽',
      group: '列操作',
      description: 'Excel 式整列选中与块拖拽：未排序列表头左键选整列、排序列右键选列，选中列任意单元格拖动整块换列序（columnSelectable）。',
      component: () => import('../demos/datatable/DataTableColumnSelection.vue'),
      code: () => import('../demos/datatable/DataTableColumnSelection.vue?raw')
    },
    {
      title: '列显隐',
      group: '列操作',
      description: '对齐官方 Column Toggle：勾选面板控制列显示 / 隐藏。',
      component: () => import('../demos/datatable/DataTableColumnToggle.vue'),
      code: () => import('../demos/datatable/DataTableColumnToggle.vue?raw')
    },

    // ---------- 列组 ----------
    {
      title: '多级表头',
      group: '列组',
      description: '对齐官方 Column Group Basic：GColumnGroup 两级表头。',
      component: () => import('../demos/datatable/DataTableColumnGroup.vue'),
      code: () => import('../demos/datatable/DataTableColumnGroup.vue?raw')
    },
    {
      title: '多级表头过滤与排序',
      group: '列组',
      description: '对齐官方 Column Group Filter & Sort：多级表头下排序与行内筛选。',
      component: () => import('../demos/datatable/DataTableColumnGroupFilterSort.vue'),
      code: () => import('../demos/datatable/DataTableColumnGroupFilterSort.vue?raw')
    },

    // ---------- 过滤 ----------
    {
      title: '行内过滤',
      group: '过滤',
      description: '对齐官方 Filter Row：filter-display="row" 每列筛选输入框。',
      component: () => import('../demos/datatable/DataTableFilterRow.vue'),
      code: () => import('../demos/datatable/DataTableFilterRow.vue?raw')
    },
    {
      title: '高级筛选',
      group: '过滤',
      description: '对齐官方 Filter Menu Advanced：filterDisplay="menu" 列头筛选菜单。',
      component: () => import('../demos/datatable/DataTableFilterMenu.vue'),
      code: () => import('../demos/datatable/DataTableFilterMenu.vue?raw')
    },

    // ---------- 数据与状态 ----------
    {
      title: '导出 CSV',
      group: '数据与状态',
      description: '对齐官方 Export：exportCSV 导出全部 / 已选行。',
      component: () => import('../demos/datatable/DataTableExport.vue'),
      code: () => import('../demos/datatable/DataTableExport.vue?raw')
    },
    {
      title: '懒加载',
      group: '数据与状态',
      description: '对齐官方 Lazy：lazy 模式按分页 / 排序 / 过滤事件拉取数据。',
      component: () => import('../demos/datatable/DataTableLazy.vue'),
      code: () => import('../demos/datatable/DataTableLazy.vue?raw')
    },
    {
      title: '空态',
      group: '数据与状态',
      description: '对齐官方 Empty State：#empty 插槽自定义空态内容。',
      component: () => import('../demos/datatable/DataTableEmpty.vue'),
      code: () => import('../demos/datatable/DataTableEmpty.vue?raw')
    },
    {
      title: '动态列',
      group: '数据与状态',
      description: '对齐官方 Dynamic Columns：运行时增删列。',
      component: () => import('../demos/datatable/DataTableDynamicColumns.vue'),
      code: () => import('../demos/datatable/DataTableDynamicColumns.vue?raw')
    },
    {
      title: '模板插槽',
      group: '数据与状态',
      description: '对齐官方 Template：header / footer 插槽与列 header / body / footer 插槽。',
      component: () => import('../demos/datatable/DataTableTemplate.vue'),
      code: () => import('../demos/datatable/DataTableTemplate.vue?raw')
    },
    {
      title: '条件样式',
      group: '数据与状态',
      description: '对齐官方 Conditional Style：row-class 按库存状态整行着色。',
      component: () => import('../demos/datatable/DataTableConditionalStyle.vue'),
      code: () => import('../demos/datatable/DataTableConditionalStyle.vue?raw')
    },
    {
      title: '右键菜单',
      group: '数据与状态',
      description: '对齐官方 Context Menu：context-menu 行右键自绘菜单。',
      component: () => import('../demos/datatable/DataTableContextMenu.vue'),
      code: () => import('../demos/datatable/DataTableContextMenu.vue?raw')
    },
    {
      title: '状态持久化',
      group: '数据与状态',
      description: '对齐官方 Stateful：state-storage + state-key 持久化分页 / 排序 / 过滤。',
      component: () => import('../demos/datatable/DataTableStateful.vue'),
      code: () => import('../demos/datatable/DataTableStateful.vue?raw')
    },

    // ---------- 加载 ----------
    {
      title: '遮罩加载',
      group: '加载',
      description: '对齐官方 Overlay：loading 遮罩。',
      component: () => import('../demos/datatable/DataTableLoadingOverlay.vue'),
      code: () => import('../demos/datatable/DataTableLoadingOverlay.vue?raw')
    },
    {
      title: '骨架加载',
      group: '加载',
      description: '对齐官方 Skeleton：加载时骨架占位。',
      component: () => import('../demos/datatable/DataTableLoadingSkeleton.vue'),
      code: () => import('../demos/datatable/DataTableLoadingSkeleton.vue?raw')
    },

    // ---------- 虚拟滚动 ----------
    {
      title: '虚拟滚动预载',
      group: '虚拟滚动',
      description: '对齐官方 Virtual Scroll Preload：1000 行虚拟滚动按需渲染。',
      component: () => import('../demos/datatable/DataTableVirtualScroll.vue'),
      code: () => import('../demos/datatable/DataTableVirtualScroll.vue?raw')
    },
    {
      title: '虚拟滚动懒加载',
      group: '虚拟滚动',
      description: '对齐官方 Virtual Scroll Lazy：滚动到底部触发 lazy-load 加载更多。',
      component: () => import('../demos/datatable/DataTableVirtualLazy.vue'),
      code: () => import('../demos/datatable/DataTableVirtualLazy.vue?raw')
    },

    // ---------- 样例 ----------
    {
      title: '综合主表',
      group: '样例',
      description: '对齐官方 Advanced：排序、过滤、多选、行展开、单元格编辑、冻结列、分页、导出与右键菜单集中在一张表。',
      component: () => import('../demos/datatable/DataTableMain.vue'),
      code: () => import('../demos/datatable/DataTableMain.vue?raw')
    },
    {
      title: '数据库编辑器',
      group: '样例',
      description: '对齐官方 Database Editor：弹窗表单对数据行增删改，分页展示。',
      component: () => import('../demos/datatable/DataTableDatabaseEditor.vue'),
      code: () => import('../demos/datatable/DataTableDatabaseEditor.vue?raw')
    }
  ]
}

export default entry
