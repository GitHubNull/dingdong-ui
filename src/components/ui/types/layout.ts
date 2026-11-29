/**
 * DingdongUI 布局组件类型
 */

export interface SplitterProps {
  direction?: 'horizontal' | 'vertical'
  resizerStyle?: Record<string, any>
  split?: boolean
  allowResize?: boolean
  paneCount?: number
  paneStyle?: Record<string, any>
  resizerClass?: string
  paneClass?: string
}

export type LayoutGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export type StackDirection = 'row' | 'column'
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

export interface StackProps {
  direction?: StackDirection
  gap?: LayoutGap
  align?: StackAlign
  justify?: StackJustify
  wrap?: boolean
  inline?: boolean
  as?: string
}

export interface BreakpointCols {
  base?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  '2xl'?: number
}

export type GridBreakpoint = keyof BreakpointCols
export type GridAlign = 'start' | 'center' | 'end' | 'stretch'

export interface GridProps {
  cols?: number | BreakpointCols
  minItem?: string
  gap?: LayoutGap
  align?: GridAlign
  as?: string
}

export type PageAsidePosition = 'left' | 'right'
export type PageStackBelow = 'sm' | 'md' | 'lg' | 'never'

export interface PageLayoutProps {
  asideWidth?: string
  asidePosition?: PageAsidePosition
  stackBelow?: PageStackBelow
}

export interface ViewStackProps {
  modelValue: string | number
  lazy?: boolean
}

export interface ViewStackItemProps {
  name: string | number
  as?: string
}

export interface SpacerProps {
  grow?: number
  as?: string
}
