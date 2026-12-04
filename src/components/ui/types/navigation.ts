/**
 * DingdongUI 导航组件类型
 */

import type { Component } from 'vue'
import type { ContainerDensity, ControlDensity } from './density'

export interface BreadcrumbItem {
  key?: string | number
  label: string
  to?: string | object
  href?: string
  icon?: string
  disabled?: boolean
}

export interface BreadcrumbProps {
  density?: ControlDensity
  items: BreadcrumbItem[]
  separator?: string
  separatorIcon?: string
  maxItems?: number
  linkComponent?: string
  ariaLabel?: string
  size?: 'small' | 'medium' | 'large'
}

export interface TabItem {
  name: string
  label: string
  icon?: Component | string
}

export interface TabsProps {
  density?: ContainerDensity
  tabs: TabItem[]
  modelValue?: string
  compact?: boolean
}

export interface TabPanelProps {
  density?: ContainerDensity
  name: string
  activeTab?: string
}

export interface DrawerProps {
  density?: ContainerDensity
  modelValue?: boolean
  title?: string
  placement?: 'left' | 'right' | 'top' | 'bottom'
  width?: string | number
  height?: string | number
  mask?: boolean
  maskClosable?: boolean
  closable?: boolean
  closeText?: string
  destroyOnClose?: boolean
  keyboard?: boolean
  zIndex?: number
  size?: 'small' | 'medium' | 'large'
  /** 原契约未定义其行为，暂不实现推挤页面等新语义。 */
  level?: string | string[]
  beforeClose?: () => Promise<boolean> | boolean
}

export interface StepItem {
  title: string
  description?: string
  subTitle?: string
  icon?: string
  status?: 'wait' | 'process' | 'finish' | 'error'
  disabled?: boolean
  [key: string]: any
}

export interface MenuItem {
  key: string | number
  title: string
  icon?: string
  disabled?: boolean
  badge?: number | string
  type?: 'item' | 'group' | 'divider' | 'submenu'
  children?: MenuItem[]
  path?: string
  target?: '_blank' | '_self'
  danger?: boolean
  [key: string]: any
}

/** PrimeVue 风格分页器（GPaginator）模板 token */
export type PaginatorTemplateToken =
  | 'FirstPageLink'
  | 'PrevPageLink'
  | 'PageLinks'
  | 'NextPageLink'
  | 'LastPageLink'
  | 'RowsPerPageDropdown'
  | 'JumpToPageDropdown'
  | 'JumpToPageInput'
  | 'CurrentPageReport'

export type PaginatorTemplate = string | Record<string, string>

export interface PageEvent {
  first: number
  rows: number
  page: number
  pageCount: number
}

export interface PaginatorProps {
  density?: ControlDensity
  ariaLabel?: string
  totalRecords?: number
  rows?: number
  first?: number
  pageLinkSize?: number
  rowsPerPageOptions?: number[]
  template?: PaginatorTemplate
  currentPageReportTemplate?: string
  alwaysShow?: boolean
}
