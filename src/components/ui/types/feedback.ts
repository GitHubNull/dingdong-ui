/**
 * DingdongUI 用户反馈组件类型
 */
import type { Component } from 'vue'

export interface AlertProps {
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
  type?: 'circle' | 'dots' | 'bars' | 'pulse'
  size?: string | number
  color?: string
  bgColor?: string
  speed?: 'slow' | 'normal' | 'fast'
  customClass?: string
}

export interface ConfirmProps {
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
