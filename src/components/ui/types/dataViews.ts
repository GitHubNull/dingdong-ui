/**
 * DingdongUI PrimeVue 风格列表/视图组件类型
 * （GDataView / GPickList / GOrderList / GTimeline / GVirtualScroller）
 */

import type { ContainerDensity } from './density'

export type VirtualScrollerOrientation = 'vertical' | 'horizontal' | 'both'

export interface VirtualScrollerProps {
  density?: ContainerDensity
  id?: string
  style?: string | Record<string, any>
  class?: string | string[] | Record<string, boolean>
  items?: any[] | any[][] | null
  itemSize?: number | number[]
  scrollHeight?: string
  scrollWidth?: string
  orientation?: VirtualScrollerOrientation
  numToleratedItems?: number
  delay?: number
  resizeDelay?: number
  lazy?: boolean
  disabled?: boolean
  loaderDisabled?: boolean
  showLoader?: boolean
  showSpacer?: boolean
  loading?: boolean
  tabindex?: string | number
  inline?: boolean
  step?: number
  appendOnly?: boolean
  autoSize?: boolean
}

export interface VirtualScrollerLazyLoadEvent {
  first: number
  last: number
}

export type DataViewLayout = 'list' | 'grid'
export type DataViewPaginatorPosition = 'top' | 'bottom' | 'both'

export interface DataViewProps {
  density?: ContainerDensity
  value?: any[] | null
  layout?: DataViewLayout
  rows?: number
  first?: number
  totalRecords?: number
  paginator?: boolean
  paginatorPosition?: DataViewPaginatorPosition
  alwaysShowPaginator?: boolean
  paginatorTemplate?: string
  pageLinkSize?: number
  rowsPerPageOptions?: number[]
  currentPageReportTemplate?: string
  sortField?: string | ((data: any) => any) | null
  sortOrder?: number | null
  lazy?: boolean
}

export type ListFilterMatchMode = 'startsWith' | 'contains' | 'endsWith'

export interface ListMoveEvent {
  originalEvent?: Event
  items: any[]
  direction?: 'source' | 'target'
}

export type OrderListMoveDirection = 'up' | 'top' | 'down' | 'bottom'

export interface ListReorderEvent {
  originalEvent?: Event
  items: any[]
  direction: OrderListMoveDirection
}

export interface OrderListProps {
  density?: ContainerDensity
  modelValue?: any[]
  dataKey?: string | ((data: any) => any)
  selection?: any[]
  metaKeySelection?: boolean
  autoOptionFocus?: boolean
  focusOnHover?: boolean
  listStyle?: string | Record<string, any>
  responsive?: boolean
  breakpoint?: string
  striped?: boolean
  tabindex?: string | number
  scrollHeight?: string
  filter?: boolean
  filterPlaceholder?: string
  filterLocale?: string
  filterMatchMode?: ListFilterMatchMode
  filterFields?: string[]
  filterMessage?: string
  emptyFilterMessage?: string
  emptyMessage?: string
  listAriaLabel?: string
  buttonProps?: Record<string, any>
  moveUpButtonProps?: Record<string, any>
  moveTopButtonProps?: Record<string, any>
  moveDownButtonProps?: Record<string, any>
  moveBottomButtonProps?: Record<string, any>
  ariaLabel?: string
  ariaLabelledby?: string
}

export interface PickListProps {
  density?: ContainerDensity
  modelValue?: any[][]
  selection?: any[][]
  dataKey?: string | ((data: any) => any)
  metaKeySelection?: boolean
  autoOptionFocus?: boolean
  focusOnHover?: boolean
  listStyle?: string | Record<string, any>
  responsive?: boolean
  breakpoint?: string
  scrollHeight?: string
  filterBy?: string | string[]
  filterLocale?: string
  filterMatchMode?: ListFilterMatchMode
  showSourceFilter?: boolean
  showTargetFilter?: boolean
  sourceFilterPlaceholder?: string
  targetFilterPlaceholder?: string
  filterMessage?: string
  emptyFilterMessage?: string
  emptyMessage?: string
  striped?: boolean
  showSourceControls?: boolean
  showTargetControls?: boolean
  buttonProps?: Record<string, any>
  moveUpButtonProps?: Record<string, any>
  moveTopButtonProps?: Record<string, any>
  moveDownButtonProps?: Record<string, any>
  moveBottomButtonProps?: Record<string, any>
  moveToTargetProps?: Record<string, any>
  moveAllToTargetProps?: Record<string, any>
  moveToSourceProps?: Record<string, any>
  moveAllToSourceProps?: Record<string, any>
  tabindex?: string | number
}

export type TimelineAlign = 'left' | 'right' | 'alternate' | 'top' | 'bottom'
export type TimelineLayout = 'vertical' | 'horizontal'

export interface TimelineProps {
  value?: any[]
  align?: TimelineAlign
  layout?: TimelineLayout
  dataKey?: string | ((data: any) => any)
}
