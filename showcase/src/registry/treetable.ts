import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTreeTable',
  category: '数据',
  route: 'treetable',
  intro: '树形表格：层级行渲染、展开 / 选择 / 排序 / 过滤 / 分页、冻结列、列宽拖拽与键盘导航。',
  importCode: `import { GTreeTable, GColumn } from 'dingdong-ui'`,
  examples: [
    // ---------- 基础 ----------
    {
      title: '基础表格',
      group: '基础',
      description: '对齐官方 Basic：层级节点树形表格。',
      component: () => import('../demos/treetable/TreeTableBasic.vue'),
      code: () => import('../demos/treetable/TreeTableBasic.vue?raw')
    },
    {
      title: '尺寸',
      group: '基础',
      description: '对齐官方 Size：size="small" 紧凑行高。',
      component: () => import('../demos/treetable/TreeTableSize.vue'),
      code: () => import('../demos/treetable/TreeTableSize.vue?raw')
    },
    {
      title: '网格线',
      group: '基础',
      description: '对齐官方 Grid Lines：show-gridlines 单元格边框。',
      component: () => import('../demos/treetable/TreeTableGridLines.vue'),
      code: () => import('../demos/treetable/TreeTableGridLines.vue?raw')
    },

    // ---------- 选择 ----------
    {
      title: '单选',
      group: '选择',
      description: '对齐官方 Single：selectionMode="single" 行单选。',
      component: () => import('../demos/treetable/TreeTableSingle.vue'),
      code: () => import('../demos/treetable/TreeTableSingle.vue?raw')
    },
    {
      title: '多选',
      group: '选择',
      description: '对齐官方 Multiple：selectionMode="multiple" 行多选。',
      component: () => import('../demos/treetable/TreeTableMultiple.vue'),
      code: () => import('../demos/treetable/TreeTableMultiple.vue?raw')
    },
    {
      title: '复选框',
      group: '选择',
      description: '对齐官方 Checkbox：复选框列三态级联（父 / 子联动与半选）。',
      component: () => import('../demos/treetable/TreeTableCheckbox.vue'),
      code: () => import('../demos/treetable/TreeTableCheckbox.vue?raw')
    },
    {
      title: '键盘导航',
      group: '选择',
      description: '对齐官方 Keyboard：↑/↓ 行移动、←/→ 折叠展开与父子移动、Space/Enter 选择、Shift 区间多选。',
      component: () => import('../demos/treetable/TreeTableKeyboard.vue'),
      code: () => import('../demos/treetable/TreeTableKeyboard.vue?raw')
    },
    {
      title: '选择事件',
      group: '选择',
      description: '对齐官方 Events：node-select / node-unselect 事件日志。',
      component: () => import('../demos/treetable/TreeTableSelectionEvents.vue'),
      code: () => import('../demos/treetable/TreeTableSelectionEvents.vue?raw')
    },

    // ---------- 排序 ----------
    {
      title: '单列排序',
      group: '排序',
      description: '对齐官方 Single Column：列 sortable 单列排序（逐层）。',
      component: () => import('../demos/treetable/TreeTableSortSingle.vue'),
      code: () => import('../demos/treetable/TreeTableSortSingle.vue?raw')
    },
    {
      title: '多列排序',
      group: '排序',
      description: '对齐官方 Multiple Columns：sort-mode="multiple" 多列排序与优先级徽标。',
      component: () => import('../demos/treetable/TreeTableSortMultiple.vue'),
      code: () => import('../demos/treetable/TreeTableSortMultiple.vue?raw')
    },
    {
      title: '预排序',
      group: '排序',
      description: '对齐官方 Presort：sort-field / sort-order 预设排序。',
      component: () => import('../demos/treetable/TreeTableSortPresort.vue'),
      code: () => import('../demos/treetable/TreeTableSortPresort.vue?raw')
    },
    {
      title: '多列预排序',
      group: '排序',
      description: '对齐官方 Multiple Presort：multi-sort-meta 预设多列排序。',
      component: () => import('../demos/treetable/TreeTableSortMultiplePresort.vue'),
      code: () => import('../demos/treetable/TreeTableSortMultiplePresort.vue?raw')
    },
    {
      title: '可移除排序',
      group: '排序',
      description: '对齐官方 Removable Sort：removable-sort 清除排序。',
      component: () => import('../demos/treetable/TreeTableSortRemovable.vue'),
      code: () => import('../demos/treetable/TreeTableSortRemovable.vue?raw')
    },

    // ---------- 分页 ----------
    {
      title: '分页',
      group: '分页',
      description: '对齐官方 Pagination Basic：根节点分页。',
      component: () => import('../demos/treetable/TreeTablePagination.vue'),
      code: () => import('../demos/treetable/TreeTablePagination.vue?raw')
    },
    {
      title: '分页模板',
      group: '分页',
      description: '对齐官方 Pagination Template：paginator-template、每页条数下拉与当前页报告。',
      component: () => import('../demos/treetable/TreeTablePaginationTemplate.vue'),
      code: () => import('../demos/treetable/TreeTablePaginationTemplate.vue?raw')
    },
    {
      title: '无头分页',
      group: '分页',
      description: '对齐官方 Pagination Headless：#paginatorcontainer 插槽自绘分页器（scope 含 page / pageCount / 上下一页回调）。',
      component: () => import('../demos/treetable/TreeTablePaginationHeadless.vue'),
      code: () => import('../demos/treetable/TreeTablePaginationHeadless.vue?raw')
    },

    // ---------- 滚动 ----------
    {
      title: '纵向滚动',
      group: '滚动',
      description: '对齐官方 Vertical：scrollable + scroll-height 固定表体高度。',
      component: () => import('../demos/treetable/TreeTableScrollVertical.vue'),
      code: () => import('../demos/treetable/TreeTableScrollVertical.vue?raw')
    },
    {
      title: '横向滚动',
      group: '滚动',
      description: '对齐官方 Horizontal：宽表横向滚动。',
      component: () => import('../demos/treetable/TreeTableScrollHorizontal.vue'),
      code: () => import('../demos/treetable/TreeTableScrollHorizontal.vue?raw')
    },
    {
      title: '弹性滚动',
      group: '滚动',
      description: '对齐官方 Flexible：定高容器 + scroll-height="flex" 滚动区吃满剩余空间。',
      component: () => import('../demos/treetable/TreeTableScrollFlexible.vue'),
      code: () => import('../demos/treetable/TreeTableScrollFlexible.vue?raw')
    },

    // ---------- 冻结 ----------
    {
      title: '冻结列',
      group: '冻结',
      description: '对齐官方 Frozen Columns：frozen 列横向滚动时固定。',
      component: () => import('../demos/treetable/TreeTableFrozenColumns.vue'),
      code: () => import('../demos/treetable/TreeTableFrozenColumns.vue?raw')
    },

    // ---------- 列宽 ----------
    {
      title: 'Fit 模式',
      group: '列宽',
      description: '对齐官方 Fit Mode：resizable-columns 默认 fit 模式。',
      component: () => import('../demos/treetable/TreeTableResizeFit.vue'),
      code: () => import('../demos/treetable/TreeTableResizeFit.vue?raw')
    },
    {
      title: 'Expand 模式',
      group: '列宽',
      description: '对齐官方 Expand Mode：column-resize-mode="expand"。',
      component: () => import('../demos/treetable/TreeTableResizeExpand.vue'),
      code: () => import('../demos/treetable/TreeTableResizeExpand.vue?raw')
    },

    // ---------- 列操作 ----------
    {
      title: '列显隐',
      group: '列操作',
      description: '对齐官方 Column Toggle：勾选面板控制列显示 / 隐藏。',
      component: () => import('../demos/treetable/TreeTableColumnToggle.vue'),
      code: () => import('../demos/treetable/TreeTableColumnToggle.vue?raw')
    },

    // ---------- 过滤 ----------
    {
      title: '过滤',
      group: '过滤',
      description: '对齐官方 Filter：filters 受控过滤树节点。',
      component: () => import('../demos/treetable/TreeTableFilter.vue'),
      code: () => import('../demos/treetable/TreeTableFilter.vue?raw')
    },

    // ---------- 数据与状态 ----------
    {
      title: '懒加载',
      group: '数据与状态',
      description: '对齐官方 Lazy Load：node-expand 异步加载子节点。',
      component: () => import('../demos/treetable/TreeTableLazy.vue'),
      code: () => import('../demos/treetable/TreeTableLazy.vue?raw')
    },
    {
      title: '空态',
      group: '数据与状态',
      description: '对齐官方 Empty State：#empty 插槽自定义空态。',
      component: () => import('../demos/treetable/TreeTableEmpty.vue'),
      code: () => import('../demos/treetable/TreeTableEmpty.vue?raw')
    },
    {
      title: '动态列',
      group: '数据与状态',
      description: '对齐官方 Dynamic Columns：运行时增删列。',
      component: () => import('../demos/treetable/TreeTableDynamicColumns.vue'),
      code: () => import('../demos/treetable/TreeTableDynamicColumns.vue?raw')
    },
    {
      title: '模板插槽',
      group: '数据与状态',
      description: '对齐官方 Template：列 body / header 与表格级插槽。',
      component: () => import('../demos/treetable/TreeTableTemplate.vue'),
      code: () => import('../demos/treetable/TreeTableTemplate.vue?raw')
    },
    {
      title: '受控展开',
      group: '数据与状态',
      description: '对齐官方 Controlled：expandedKeys 受控展开 / 收起。',
      component: () => import('../demos/treetable/TreeTableControlled.vue'),
      code: () => import('../demos/treetable/TreeTableControlled.vue?raw')
    },
    {
      title: '右键菜单',
      group: '数据与状态',
      description: '对齐官方 ContextMenu：行右键自绘菜单。',
      component: () => import('../demos/treetable/TreeTableContextMenu.vue'),
      code: () => import('../demos/treetable/TreeTableContextMenu.vue?raw')
    },

    // ---------- 加载 ----------
    {
      title: '遮罩加载',
      group: '加载',
      description: '对齐官方 Overlay：loading 遮罩。',
      component: () => import('../demos/treetable/TreeTableLoadingOverlay.vue'),
      code: () => import('../demos/treetable/TreeTableLoadingOverlay.vue?raw')
    },
    {
      title: '骨架加载',
      group: '加载',
      description: '对齐官方 Skeleton：加载期间骨架占位。',
      component: () => import('../demos/treetable/TreeTableLoadingSkeleton.vue'),
      code: () => import('../demos/treetable/TreeTableLoadingSkeleton.vue?raw')
    }
  ]
}

export default entry
