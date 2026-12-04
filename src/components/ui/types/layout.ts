/** DingdongUI 布局组件类型 */
import type { ContainerDensity } from './density'

export interface SplitterProps {
  density?: ContainerDensity
  layout?: 'horizontal' | 'vertical'
  split?: number
  minSize?: number
  maxSize?: number
  disabled?: boolean
  resizerWidth?: number
  persistent?: boolean
  persistentKey?: string
  responsive?: boolean
  breakpoint?: number
}

export type LayoutGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type StackDirection = 'row' | 'column'
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

export interface StackProps {
  density?: ContainerDensity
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
  density?: ContainerDensity
  cols?: number | BreakpointCols
  minItem?: string
  gap?: LayoutGap
  align?: GridAlign
  as?: string
}

export type PageAsidePosition = 'left' | 'right'
export type PageStackBelow = 'sm' | 'md' | 'lg' | 'never'

export interface PageLayoutProps {
  density?: ContainerDensity
  asideWidth?: string
  asidePosition?: PageAsidePosition
  stackBelow?: PageStackBelow
}

export interface ViewStackProps {
  density?: ContainerDensity
  modelValue: string | number
  lazy?: boolean
}

export interface ViewStackItemProps {
  density?: ContainerDensity
  name: string | number
  as?: string
}

export interface SpacerProps {
  density?: ContainerDensity
  grow?: number
  as?: string
}
