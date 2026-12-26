/**
 * DingdongUI 用户反馈组件类型
 */
import type { Component } from 'vue'
import type { ContainerDensity, ControlDensity } from './density'

export interface ModalProps {
  density?: ContainerDensity
  modelValue: boolean
  title?: string
  width?: string | number
  height?: string | number
  closable?: boolean
  maskClosable?: boolean
  closeOnEscape?: boolean
  destroyOnClose?: boolean
  size?: 'small' | 'medium' | 'large' | 'xlarge' | 'fullscreen'
  bodyClass?: string
  compact?: boolean
  compactHeader?: boolean
}

export interface DropdownProps {
  density?: ContainerDensity
  trigger?: 'click' | 'hover'
  placement?: 'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end'
  disabled?: boolean
  arrow?: boolean
  /** 原 Tailwind 间距单位，1 = 4px。 */
  offset?: number
}

export interface TooltipProps {
  density?: ControlDensity
  content?: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  trigger?: 'hover' | 'click'
  disabled?: boolean
  arrow?: boolean
  /** 显示延迟（ms） */
  delay?: number
  /** 隐藏延迟（ms），鼠标移出后经过该时长再关闭 */
  hideDelay?: number
  /** 持续显示策略：'persistent' 一直显示直到移出/点击外部；正数 ms 表示显示后自动消失 */
  duration?: number | 'persistent'
  /** 淡入淡出过渡时长（ms） */
  transitionDuration?: number
  width?: number | string
  /** 图标：dd-* / fas: / ri- 图标名或 Vue 组件 */
  icon?: string | Component
  /** 标题文本 */
  title?: string
  /** 正文文本（优先于 content） */
  body?: string
  /** 文字颜色（正文与默认前景） */
  textColor?: string
  /** 背景颜色（含箭头填充色） */
  backgroundColor?: string
  /** 前景强调色（图标与标题颜色；未传时跟随 textColor） */
  foregroundColor?: string
  /** 字体大小（数字按 px） */
  fontSize?: number | string
}

export interface DropdownItemProps {
  density?: ControlDensity
  disabled?: boolean
  divided?: boolean
  icon?: string
  shortcut?: string
  danger?: boolean
}

export interface MessageProps {
  density?: ControlDensity
  maxCount?: number
  placement?: 'top' | 'center'
  offset?: number
}

export interface ToastProps {
  density?: ControlDensity
}

export interface AlertProps {
  density?: ControlDensity
  type?: 'success' | 'info' | 'warning' | 'error'
  title?: string
  description?: string
  closable?: boolean
  showIcon?: boolean
  center?: boolean
  banner?: boolean
  closeText?: string
  closeIcon?: string
  modelValue?: boolean
}

export interface MessageItem {
  id: string
  type: 'success' | 'info' | 'warning' | 'error'
  content: string
  duration?: number
  closable?: boolean
  showIcon?: boolean
  onClose?: () => void
}

export interface NotificationAction {
  label: string
  type?: 'primary' | 'secondary' | 'link'
  onClick?: () => void
}

export interface NotificationItem {
  id: string
  type: 'success' | 'info' | 'warning' | 'error'
  title?: string
  description: string
  duration?: number
  closable?: boolean
  showIcon?: boolean
  actions?: NotificationAction[]
  onClose?: () => void
}

export interface LoadingProps {
  density?: ControlDensity
  modelValue?: boolean
  text?: string
  overlay?: boolean
  lock?: boolean
  size?: 'small' | 'medium' | 'large'
  spinnerType?: 'circle' | 'dots' | 'bars' | 'pulse'
  spinnerSize?: string | number
  spinnerColor?: string
  background?: string
  customClass?: string
  zIndex?: number
}

export interface SpinnerProps {
  density?: ControlDensity
  type?: 'circle' | 'dots' | 'bars' | 'pulse'
  size?: string | number
  color?: string
  bgColor?: string
  speed?: 'slow' | 'normal' | 'fast'
  customClass?: string
}

export interface ConfirmProps {
  density?: ContainerDensity
  modelValue?: boolean
  title?: string
  content?: string
  type?: 'info' | 'success' | 'warning' | 'error'
  showIcon?: boolean
  showCancelButton?: boolean
  confirmText?: string
  cancelText?: string
  confirmButtonType?: 'primary' | 'danger'
  closable?: boolean
  closeOnClickOverlay?: boolean
  beforeConfirm?: () => Promise<boolean> | boolean
  beforeCancel?: () => Promise<boolean> | boolean
}

export type RadialMenuIcon = string | Component

export interface RadialMenuItem {
  id?: string
  label: string
  /** 图标名（fas fa-x / 短名 / dd-x）或组件 */
  icon?: RadialMenuIcon
  disabled?: boolean
  children?: RadialMenuItem[]
  command?: () => void
}

export interface RadialMenuPoint {
  x: number
  y: number
}

/** 模式拨盘（GModeDial）项 */
export interface ModeDialItem {
  key: string
  label: string
  /** 图标名（fas fa-x / 短名 / dd-x）或组件 */
  icon?: RadialMenuIcon
  disabled?: boolean
}

/** PrimeVue 风格 SpeedDial（GSpeedDial）类型 */
export type SpeedDialDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'up-left'
  | 'up-right'
  | 'down-left'
  | 'down-right'

export type SpeedDialType = 'linear' | 'circle' | 'semi-circle' | 'quarter-circle'

export interface SpeedDialItem {
  label?: string
  icon?: string
  command?: () => void
  disabled?: boolean
  separator?: boolean
  url?: string
  target?: '_blank' | '_self'
  [key: string]: any
}

export interface SpeedDialTooltipOptions {
  event?: 'hover' | 'focus' | 'both'
  position?: 'top' | 'bottom' | 'left' | 'right'
  showDelay?: number
  hideDelay?: number
}

export interface SpeedDialProps {
  model?: SpeedDialItem[]
  visible?: boolean
  direction?: SpeedDialDirection
  transitionDelay?: number
  type?: SpeedDialType
  radius?: number
  mask?: boolean
  disabled?: boolean
  hideOnClickOutside?: boolean
  buttonClass?: string | string[] | Record<string, boolean>
  maskStyle?: string | Record<string, any>
  maskClass?: string | string[] | Record<string, boolean>
  showIcon?: string
  hideIcon?: string
  rotateAnimation?: boolean
  tooltipOptions?: SpeedDialTooltipOptions
  buttonProps?: Record<string, any>
  actionButtonProps?: Record<string, any>
  ariaLabel?: string
  ariaLabelledby?: string
}
