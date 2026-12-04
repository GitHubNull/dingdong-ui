/**
 * DingdongUI 表单组件类型
 */

export interface FormRule {
  required?: boolean
  message?: string
  pattern?: RegExp
  min?: number
  max?: number
  minLength?: number
  maxLength?: number
  validator?: (value: any, rule: FormRule) => boolean | string | Promise<boolean | string>
  trigger?: 'blur' | 'change' | 'input'
}

export type FormRules = Record<string, FormRule | FormRule[]>

export interface FormProps {
  model?: Record<string, any>
  rules?: FormRules
  labelWidth?: string
  labelPosition?: 'left' | 'right' | 'top'
  inline?: boolean
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  showMessage?: boolean
  scrollToError?: boolean
}

export interface FieldsetProps {
  legend?: string
  description?: string
  help?: string
  disabled?: boolean
  required?: boolean
  error?: boolean
  errorMessage?: string
  size?: 'small' | 'medium' | 'large'
  variant?: 'default' | 'bordered' | 'filled'
  layout?: 'vertical' | 'horizontal' | 'inline'
}

export interface ValidationRule {
  required?: boolean
  message?: string
  pattern?: RegExp
  min?: number
  max?: number
  minLength?: number
  maxLength?: number
  validator?: (value: any) => boolean | string | Promise<boolean | string>
  trigger?: 'blur' | 'change' | 'input'
}

export interface ValidationProps {
  modelValue?: any
  label?: string
  rules?: ValidationRule[]
  required?: boolean
  help?: string
  successMessage?: string
  showSuccess?: boolean
  validateTrigger?: 'blur' | 'change' | 'input' | 'manual'
  size?: 'small' | 'medium' | 'large'
  layout?: 'vertical' | 'horizontal'
  labelWidth?: string
}

export interface UploadFile {
  uid: string
  name: string
  size: number
  type: string
  status: 'ready' | 'uploading' | 'done' | 'error'
  percent?: number
  url?: string
  raw?: File
  response?: any
  error?: any
}

/** PrimeVue 风格 InputTags（GInputTags）类型 */
export interface InputTagsProps {
  density?: import('./density').ControlDensity
  modelValue?: string[]
  defaultValue?: string[]
  name?: string
  typeahead?: boolean
  suggestions?: any[]
  optionLabel?: string | ((option: any) => string)
  optionDisabled?: string | ((option: any) => boolean)
  optionGroupLabel?: string | ((group: any) => string)
  optionGroupChildren?: string | ((group: any) => any[])
  scrollHeight?: string
  placeholder?: string
  size?: 'small' | 'large'
  invalid?: boolean
  disabled?: boolean
  variant?: 'outlined' | 'filled'
  dataKey?: string | ((option: any) => any)
  max?: number
  delimiter?: string | RegExp
  allowDuplicate?: boolean
  addOnBlur?: boolean
  addOnPaste?: boolean
  addOnTab?: boolean
  minLength?: number
  delay?: number
  appendTo?: string | HTMLElement
  inputId?: string
  inputStyle?: string | Record<string, any>
  inputClass?: string | string[] | Record<string, boolean>
  inputProps?: Record<string, any>
  overlayStyle?: string | Record<string, any>
  overlayClass?: string | string[] | Record<string, boolean>
  autoOptionFocus?: boolean
  focusOnHover?: boolean
  searchMessage?: string
  emptySearchMessage?: string
  emptyMessage?: string
  showEmptyMessage?: boolean
  fluid?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  formControl?: Record<string, any>
}

export interface InputTagsAddEvent {
  value: string
}

export interface InputTagsRemoveEvent {
  value: string
  index: number
}

export interface InputTagsCompleteEvent {
  query: string
  originalEvent?: Event
}
