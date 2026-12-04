/** Public contracts shared by the basic components and their type exports. */
import type { ControlDensity } from './density'

export interface ButtonProps {
  density?: ControlDensity
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'toolbar' | 'action' | 'icon'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  layout?: 'horizontal' | 'vertical'
  disabled?: boolean
  loading?: boolean
  icon?: string
  iconOnly?: boolean
  title?: string
}

export interface InputProps {
  density?: ControlDensity
  modelValue?: string
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search'
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  error?: string
  prefixIcon?: string
  suffixIcon?: string
  clearable?: boolean
  size?: 'sm' | 'md' | 'lg'
  min?: number
  max?: number
}

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface SelectProps {
  density?: ControlDensity
  modelValue?: string | number
  label?: string
  placeholder?: string
  options: SelectOption[]
  disabled?: boolean
  error?: string
  size?: 'small' | 'medium' | 'large'
  ariaLabel?: string
}
