import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import type { SendTarget } from '../GHttpMessageToolbar.vue'
import type {
  HttpContextMenuMode,
  HttpExtraView,
  HttpFontSettings,
  HttpHeaderViewOptions,
  HttpHighlightRange,
  HttpMessageKind,
  HttpMessageMeta,
  HttpMessagePayload,
  HttpRenderServices,
  HttpViewerHighlights,
  HttpViewerBookmarks,
  SearchOptions
} from './httpTypes'
import type { ScreenshotServices, ScreenshotWatermark } from '../screenshot/annotationTypes'

export type ViewerLayout = 'tabs' | 'horizontal' | 'vertical'
export type ViewerPanels = 'both' | 'request' | 'response'

export interface ViewerEmptyText {
  title?: string
  hint?: string
}

export interface HttpMessagePanelProps {
  kind: HttpMessageKind
  message?: HttpMessagePayload | null
  view?: string
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  searchDefaults?: Partial<SearchOptions>
  active?: boolean
  editable?: boolean
  /** 美化视图始终以只读树形渲染（折叠/低价值头/时间本地化），编辑走原始视图 */
  prettyReadonly?: boolean
  maxUndoSteps?: number
  chrome?: 'tabs' | 'split' | 'single'
  meta?: HttpMessageMeta
  wheelZoom?: boolean
  extraViews?: HttpExtraView[]
  contextMenu?: HttpContextMenuMode
  fontSettings?: HttpFontSettings | null
  emptyTitle?: string
  emptyHint?: string
  renderServices?: HttpRenderServices | null
  headerViewOptions?: HttpHeaderViewOptions
  highlights?: HttpHighlightRange[]
  bookmarks?: CodeEditorBookmark[]
  highlightable?: boolean
  bookmarkable?: boolean
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
}

export interface HttpMessageViewerProps {
  request?: HttpMessagePayload | null
  response?: HttpMessagePayload | null
  requestMeta?: HttpMessageMeta
  responseMeta?: HttpMessageMeta
  /** 单面板模式：只显示请求或响应，占满并隐藏布局切换 */
  panels?: ViewerPanels
  layout?: ViewerLayout
  /** 分栏占比（0-100），v-model:split */
  split?: number
  /** 标签/分栏顺序，v-model:tabOrder */
  tabOrder?: HttpMessageKind[]
  /** 双面板共享默认视图；按侧可用 requestView/responseView 覆盖 */
  view?: string
  requestView?: string
  responseView?: string
  editable?: boolean
  editableRequest?: boolean
  editableResponse?: boolean
  /** 美化视图始终以只读树形渲染（折叠/低价值头/时间本地化），编辑走原始视图 */
  prettyReadonly?: boolean
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  /** 搜索快捷键，如 'ctrl+f'；空串禁用 */
  shortcut?: string
  searchDefaults?: Partial<SearchOptions>
  maxUndoSteps?: number
  sendTargets?: SendTarget[]
  /** 按侧覆盖发送到目标（缺省回退 sendTargets） */
  sendTargetsByKind?: Partial<Record<HttpMessageKind, SendTarget[]>>
  /** 当前激活标签（v-model:activeTab 受控，供手动流水线一次性激活切页） */
  activeTab?: HttpMessageKind
  /** 导出内置浏览器下载兜底 */
  exportDownload?: boolean
  /** Ctrl+滚轮缩放面板字号（按档位跳变） */
  wheelZoom?: boolean
  /** 追加动态视图页签（如 pipeline） */
  extraViews?: HttpExtraView[]
  /** 按侧覆盖额外视图页签 */
  extraViewsByKind?: Partial<Record<HttpMessageKind, HttpExtraView[]>>
  /** 右键菜单策略 */
  contextMenu?: HttpContextMenuMode
  /** 外部字体设置 */
  fontSettings?: HttpFontSettings | null
  /** 空态文案覆盖 */
  emptyRequest?: ViewerEmptyText
  emptyResponse?: ViewerEmptyText
  /** 渲染视图外部动作 */
  renderServices?: HttpRenderServices | null
  /** 隐藏全部工具条 */
  hideToolbar?: boolean
  /** 标签页布局下两侧面板 v-show 保活（保留显示选项与滚动位置） */
  keepAlive?: boolean
  /** Header 展示层配置（低价值头追加/覆盖、时间本地化格式等，仅作用于 pretty 视图显示） */
  headerViewOptions?: HttpHeaderViewOptions
  /** 选区背景高亮（按侧隔离），支持 v-model:highlights 与非受控 */
  highlights?: HttpViewerHighlights
  /** 行号书签标记（按侧隔离），支持 v-model:bookmarks 与非受控 */
  bookmarks?: HttpViewerBookmarks
  /** 是否启用选区高亮（仅 raw/pretty 可打印文本生效） */
  highlightable?: boolean
  /** 是否启用点击行号槽标记注释（仅 raw/pretty 生效） */
  bookmarkable?: boolean
  bookmarkIcon?: CodeEditorBookmarkIcon
  bookmarkColor?: string
  /** 导出菜单 PNG 项是否启用内置渲染/标注/复制（false 时仅 emit export） */
  builtinScreenshot?: boolean
  /** 截图标注宿主服务（另存/复制接管）与默认水印 */
  screenshotServices?: ScreenshotServices
  screenshotWatermark?: ScreenshotWatermark
  /** 内置截图文件名前缀 */
  screenshotFilename?: string
}
