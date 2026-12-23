/**
 * 数据展示UI组件包
 * 
 * 包含用于展示和呈现数据的组件，这些组件通常：
 * - 专注于信息的可视化展示
 * - 提供清晰的数据结构化呈现
 * - 支持多种展示模式和样式
 * - 适用于数据密集型界面
 */

// 容器展示组件
export { default as GCard } from './GCard.vue'
export { default as GPanel } from './GPanel.vue'
export { default as GAccordion } from './GAccordion.vue'
export { default as GToolbar } from './GToolbar.vue'
export { default as GStatusBar } from './GStatusBar.vue'

// 数据表格
export { default as GTable } from './GTable.vue'

// 状态展示组件
export { default as GBadge } from './GBadge.vue'
export { default as GProgress } from './GProgress.vue'
export { default as GAvatar } from './GAvatar.vue'

// 占位和空状态组件
export { default as GEmpty } from './GEmpty.vue'
export { default as GSkeleton } from './GSkeleton.vue'

// 工作台面板组件
export { default as GPanelHeader } from './GPanelHeader.vue'
export { default as GVirtualList } from './GVirtualList.vue'

// PrimeVue 风格虚拟滚动器 / 时间线 / 顺序列表
export { default as GVirtualScroller } from './GVirtualScroller.vue'
export { default as GTimeline } from './GTimeline.vue'
export { default as GOrderList } from './GOrderList.vue'
export { default as GDataView } from './GDataView.vue'

// PrimeVue 风格数据表格（列定义 / 多级表头 / 表格）
export { default as GColumn } from './GColumn.vue'
export { default as GColumnGroup } from './GColumnGroup.vue'
export { default as GRow } from './GRow.vue'
export { default as GDataTable } from './GDataTable.vue'

// PrimeVue 风格树
export { default as GTree } from './GTree.vue'
export { default as GTreeTable } from './GTreeTable.vue'
export { default as GPickList } from './GPickList.vue'
export { default as GOrganizationChart } from './GOrganizationChart.vue'

// 导出相关类型
export type {
  TableColumn,
  TableProps,
  AccordionItem,
  TreeNode,
  TreeProps,
  DescriptionItem,
  EmptyProps,
  SkeletonProps,
  // PrimeVue 复刻批次：DataTable / Tree / TreeTable / 列表视图
  SortOrder,
  SortMeta,
  DataTableSortMeta,
  DataTableSortMode,
  DataTableSelectionMode,
  DataTableCompareSelectionBy,
  DataTableColumnResizeMode,
  DataTableRowGroupMode,
  DataTableEditMode,
  DataTableStateStorage,
  DataTableFilterDisplay,
  DataTablePaginatorPosition,
  DataTableSize,
  ColumnSelectionMode,
  ColumnAlignFrozen,
  ColumnGroupType,
  FilterConstraint,
  FilterOperator,
  FilterMeta,
  DataTableFilterMeta,
  DataTableExpandedRows,
  DataTableEditingRows,
  ColumnProps,
  ColumnGroupProps,
  DataTableProps,
  SortEvent,
  FilterEvent,
  RowSelectEvent,
  RowUnselectEvent,
  RowExpandEvent,
  RowCollapseEvent,
  RowReorderEvent,
  ColumnReorderEvent,
  ColumnContextMenuEvent,
  ColumnResizeEndEvent,
  ContextMenuEvent,
  StateSaveEvent,
  StateRestoreEvent,
  CellEditInitEvent,
  CellEditCompleteEvent,
  CellEditCancelEvent,
  RowEditInitEvent,
  RowEditSaveEvent,
  RowEditCancelEvent,
  TreeSelectionMode,
  TreeFilterMode,
  TreeLoadingMode,
  TreeSelectionState,
  TreeSelectionKeys,
  TreeExpandedKeys,
  TreeViewProps,
  TreeNodeEvent,
  TreeNodeDropEvent,
  TreeTableProps,
  TreeTableExpandedKeys,
  TreeTableSelectionKeys,
  TreeTableSortMeta,
  TreeTableFilterMeta,
  TreeTableSelectionMode,
  TreeTableLoadingMode,
  TreeTableRowContext,
  OrganizationChartSelectionMode,
  OrganizationChartSelectionKeys,
  OrganizationChartCollapsedKeys,
  OrganizationChartProps,
  OrganizationChartNodeContext,
  VirtualScrollerOrientation,
  VirtualScrollerProps,
  VirtualScrollerLazyLoadEvent,
  DataViewLayout,
  DataViewPaginatorPosition,
  DataViewProps,
  ListFilterMatchMode,
  ListMoveEvent,
  OrderListMoveDirection,
  ListReorderEvent,
  OrderListProps,
  PickListProps,
  TimelineAlign,
  TimelineLayout,
  TimelineProps
} from '../types'

// 这个包专注于：
// ✅ 数据可视化展示
// ✅ 信息结构化呈现
// ✅ 状态和进度显示
// ✅ 内容组织和分组
// ✅ 列表和树形展示
// ✅ 空状态和占位符
// ✅ 描述性信息展示
// HTTP 报文查看器（容器 / 面板 / 四视图 / 视图标签）
export { default as GHttpRawView } from './GHttpRawView.vue'
export { default as GHttpPrettyView } from './GHttpPrettyView.vue'
export { default as GHttpHexView } from './GHttpHexView.vue'
export { default as GHttpRenderView } from './GHttpRenderView.vue'
export { default as GHttpMessageViewTabs } from './GHttpMessageViewTabs.vue'
export { default as GHttpMessagePanel } from './GHttpMessagePanel.vue'
export { default as GHttpMessageViewer } from './GHttpMessageViewer.vue'
export { default as GHttpMessageTabHeader } from './GHttpMessageTabHeader.vue'
export { default as GHttpMessageToolbar } from './GHttpMessageToolbar.vue'
export { default as GHttpMessageSearchBar } from './GHttpMessageSearchBar.vue'
export { default as GHttpCodecResultModal } from './GHttpCodecResultModal.vue'
export { default as GHttpPathFilterModal } from './GHttpPathFilterModal.vue'
export type { HttpHeaderViewOptions } from './httpUtils/httpTypes'
export { default as GScreenshotAnnotator } from './GScreenshotAnnotator.vue'
export type {
  ScreenshotTool,
  ScreenshotArrowDirection,
  ScreenshotArrowHead,
  ScreenshotLineStyle,
  ScreenshotTextAlign,
  ScreenshotPoint,
  ScreenshotShape,
  ScreenshotWatermark,
  ScreenshotStyleOptions,
  ScreenshotServices,
  ScreenshotSavePayload,
  ScreenshotAnnotatorProps
} from './screenshot/annotationTypes'
export type {
  HttpHighlightRange,
  HttpHighlightKind,
  HttpHighlightPreset,
  HttpViewerHighlights,
  HttpViewerBookmarks
} from './httpUtils/httpTypes'
export type {
  HttpMessagePanelProps,
  HttpMessageViewerProps,
  ViewerLayout,
  ViewerPanels,
  ViewerEmptyText
} from './httpUtils/httpViewerProps'
export type { HttpScreenshotScope, HttpScreenshotCaptureMode } from './httpUtils/httpCaptureSnapshot'

// 简化版 010 Editor 风格二进制编辑查看器
export { default as GBinaryEditor } from './GBinaryEditor.vue'
export {
  MemoryBinaryDocument,
  SourceBinaryDocument,
  BinaryUndoStack,
  createMemoryDocument,
  createSourceDocument
} from './binary/binaryDocument'
export { inspectBytes } from './binary/binaryInspector'
export {
  searchBinaryBytes,
  parseHexInput,
  formatBytesAsHex,
  parseOffsetInput
} from './binary/binarySearch'
export type {
  BinaryByteRange,
  BinaryChangePatch,
  BinaryChangeEvent,
  BinaryDataSource,
  BinaryDocument,
  BinaryHighlightColor,
  BinaryHighlightRange,
  BinaryBookmark,
  BinaryHashAlgorithm,
  BinaryHashScope,
  BinaryHashRequest,
  BinaryHashProvider,
  BinarySearchMode,
  BinarySearchQuery,
  BinarySearchMatch,
  BinarySearchProvider,
  BinaryBytesPerLineMode,
  BinaryEndianness,
  BinaryEditRegion,
  BinarySideTab,
  BinaryEditorProps,
  InspectorEntry
} from './binary/binaryTypes'
