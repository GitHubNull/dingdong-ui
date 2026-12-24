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

/** GCodeEditor 支持的语法高亮语言（未知值回退为纯文本） */
export type CodeEditorLanguage = 'text' | 'css' | 'js' | 'html' | 'vue' | 'go' | 'python' | 'json' | 'xml' | 'http'

export type CodeEditorBookmarkIcon = 'flag' | 'pin' | 'hash' | 'dot' | 'check' | 'warning' | 'note'

export interface CodeEditorBookmark {
  /** 1 起行号 */
  line: number
  note?: string
  icon?: CodeEditorBookmarkIcon
  color?: string
  /** HTTP 查看器标记语义：永久标记（宿主持久化）；代码编辑器不使用 */
  persist?: boolean
  /** HTTP 查看器标记语义：创建时所在视图；缺省 = 兼容旧数据，所有文本视图都显示 */
  view?: 'raw' | 'pretty'
}

export interface CodeEditorHighlightRange {
  start: number
  end: number
  /** 背景高亮颜色（CSS 颜色，可省略回退默认高亮色） */
  color?: string
  /** HTTP 查看器标记语义：永久标记（宿主持久化）；代码编辑器不使用 */
  persist?: boolean
  /** HTTP 查看器标记语义：创建时所在视图；代码编辑器不使用 */
  view?: 'raw' | 'pretty'
}

export interface CodeEditorShortcuts {
  undo?: string
  redo?: string
  search?: string
  replace?: string
  moveLineUp?: string
  moveLineDown?: string
  deleteLine?: string
  zoomIn?: string
  zoomOut?: string
  /** 选中字符串转大写快捷键，默认 Mod+Shift+U */
  toUpperCase?: string
  /** 选中字符串转小写快捷键，默认 Mod+Shift+L */
  toLowerCase?: string
}

export type CodeEditorSplitLayout = 'off' | 'horizontal' | 'vertical'
export type CodeEditorSplitScrollMode = 'linked' | 'independent' | 'locked'

export interface CodeEditorHexFormat {
  /** 字节前缀，默认 ''（可传 '0x'） */
  prefix?: string
  /** 多字节分隔符，默认 ' '（可传 ', '、',' 或 ''） */
  separator?: string
  /** hex 字母大写，默认 false */
  uppercase?: boolean
}

export type CodeEditorFileEncoding = 'utf-8' | 'utf-8-bom' | 'utf-16le' | 'utf-16be' | 'latin1'
export type CodeEditorOpenEncoding = 'utf-8' | 'utf-16le' | 'gbk' | 'latin1' | 'utf-8-bom'

export interface CodeEditorTab {
  id: string
  label: string
  content: string
  language?: string
}

export interface CodeEditorMenuContext {
  value: string
  selection: string
  selectionStart: number
  selectionEnd: number
  line: number
  hasSelection: boolean
}

export interface CodeEditorMenuApi {
  getValue: () => string
  setValue: (value: string, selectionStart?: number, selectionEnd?: number) => void
  insertText: (text: string) => void
  replaceSelection: (text: string) => void
  copy: (text?: string) => Promise<void>
  openQr: (text: string) => void
  focus: () => void
}

export interface CodeEditorMenuItem {
  id?: string
  label?: string
  /** ContextMenu 内置图标键：undo/redo/cut/copy/paste/selectAll/code/qr/bookmark */
  icon?: string
  shortcut?: string
  divider?: boolean
  disabled?: boolean
  /** 子菜单（最多 5 级，超出层级不再渲染） */
  children?: CodeEditorMenuItem[]
  action?: (context: CodeEditorMenuContext, api: CodeEditorMenuApi) => void
}

/** GCodeEditor 组件 Props */
export interface CodeEditorProps {
  density?: import('./density').ControlDensity
  modelValue: string
  language?: string
  theme?: 'light' | 'dark'
  showLineNumbers?: boolean
  lineHeight?: number
  fontSize?: number
  tabSize?: number
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  autoResize?: boolean
  fill?: boolean
  minHeight?: string
  maxHeight?: string
  showToolbar?: boolean
  softWrap?: boolean
  showInvisible?: boolean
  rulerColumn?: number
  fontFamily?: string
  minFontSize?: number
  maxFontSize?: number
  showUndoRedo?: boolean
  shortcuts?: CodeEditorShortcuts
  searchAutoHide?: boolean
  searchNavigation?: 'vertical' | 'horizontal'
  contextMenu?: CodeEditorMenuItem[]
  contextMenuExtra?: CodeEditorMenuItem[]
  bookmarks?: CodeEditorBookmark[]
  highlights?: CodeEditorHighlightRange[]
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
  showMinimap?: boolean
  exportFileName?: string
  /** 代码折叠（支持 json、js/ts、go/golang、xml 及其别名），默认开启 */
  foldable?: boolean
  /** 右键 Hex 编码默认格式（0x 前缀、分隔符、大小写） */
  hexFormat?: CodeEditorHexFormat
  /** 同一份代码分屏：horizontal 左右、vertical 上下、off 关闭，默认 off */
  splitLayout?: CodeEditorSplitLayout
  /** 分屏滚动联动：linked 双向联动、independent 独立、locked 参考屏锁定，默认 independent */
  splitScrollMode?: CodeEditorSplitScrollMode
  /** 分屏第一块占比（0~1 小数，默认 0.5 五五开；限制在 0.15~0.85，支持 v-model:splitRatio 与拖动分隔条调整） */
  splitRatio?: number
  /** 参考屏锁定时图标，默认 dd-lock */
  splitLockIcon?: string
  /** 参考屏未锁定（可点击锁定）图标，默认 dd-unlock */
  splitUnlockIcon?: string
  /** 参考屏锁定按钮提示文案 */
  splitLockTooltip?: string
  /** 未锁定按钮提示文案 */
  splitUnlockTooltip?: string
  /** 多标签编辑开关（传入 tabs 时也自动开启），默认关闭 */
  multiTab?: boolean
  /** 多标签数据（v-model:tabs）；未传时组件内部自管理 */
  tabs?: CodeEditorTab[]
  /** 当前标签 id（v-model:activeTabId） */
  activeTabId?: string
  /** 标签数量上限（硬上限 5），默认 5 */
  maxTabs?: number
  /** 另存为编码，默认 utf-8 */
  saveEncoding?: CodeEditorFileEncoding
  /** 打开文件解码编码（自动识别 BOM 覆盖），默认 utf-8 */
  openEncoding?: CodeEditorOpenEncoding
}
