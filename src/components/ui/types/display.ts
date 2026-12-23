/**
 * DingdongUI 数据展示组件类型
 */
import type { ContainerDensity, ControlDensity } from './density'

/** 拖拽提示光标：常用枚举 + 任意合法 CSS cursor 值（默认 move 四向箭头，可配 grab/grabbing 手形等） */
export type DragCursor = 'move' | 'grab' | 'grabbing' | 'pointer' | 'all-scroll' | 'default' | (string & {})

export interface TableColumn {
  key: string
  title: string
  dataIndex?: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  /** 排序取值器（仅排序用，不影响单元格渲染） */
  sortValue?: (record: any) => unknown
  fixed?: 'left' | 'right'
  formatter?: (value: any, record: any) => string
}

export interface TableProps {
  density?: ContainerDensity
  columns: TableColumn[]
  dataSource: any[]
  title?: string
  size?: 'small' | 'medium' | 'large'
  bordered?: boolean
  striped?: boolean
  hoverable?: boolean
  loading?: boolean
  rowKey?: string | ((record: any) => string)
  rowSelection?: boolean
  selectedRowKeys?: string[]
  pagination?: boolean
  current?: number
  pageSize?: number
  paginationMode?: 'local' | 'remote'
  total?: number
  showHeader?: boolean
  sticky?: boolean
  showRowNumber?: boolean
  rowNumberStart?: number
  columnDraggable?: boolean
  /** 列拖拽提示光标（默认 move 四向箭头；可配 grab/grabbing 手形或任意合法 CSS cursor 值） */
  dragCursor?: DragCursor
  columnWidths?: Record<string, number>
  showResizeHandle?: boolean
  resizeHandleIcon?: string
  showBorder?: boolean
  maxHeight?: string
  fillHeight?: boolean
  tableLayout?: 'auto' | 'fixed'
  emptyText?: string
  emptyHint?: string
}

export interface TreeNode {
  [key: string]: any
  children?: TreeNode[]
}

export interface TreeProps {
  data?: TreeNode[]
  checkable?: boolean
  selectable?: boolean
  draggable?: boolean
  searchable?: boolean
  showIcon?: boolean
  showLine?: boolean
  defaultExpandAll?: boolean
  expandedKeys?: (string | number)[]
  selectedKeys?: (string | number)[]
  checkedKeys?: (string | number)[]
  keyField?: string
  titleField?: string
  childrenField?: string
  iconField?: string
  disabledField?: string
  indent?: number
  size?: 'small' | 'medium' | 'large'
}

export interface AccordionItem {
  key?: string | number
  title: string
  content?: string
  disabled?: boolean
  extra?: string
}

export interface DescriptionItem {
  label: string
  value: any
  span?: number
  labelStyle?: string
  valueStyle?: string
  [key: string]: any
}

export interface EmptyProps {
  density?: ControlDensity
  description?: string
  image?: string
  icon?: string
  size?: 'small' | 'medium' | 'large'
  type?: 'default' | 'search' | 'network' | 'permission' | 'error'
}

export interface SkeletonProps {
  density?: ControlDensity
  loading?: boolean
  avatar?: boolean | { size?: 'small' | 'medium' | 'large'; shape?: 'circle' | 'square' }
  title?: boolean | { width?: string }
  paragraph?: boolean | { rows?: number; widths?: string[] }
  animated?: boolean
  size?: 'small' | 'medium' | 'large'
  direction?: 'horizontal' | 'vertical'
}
