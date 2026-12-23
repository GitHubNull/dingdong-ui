/**
 * 单面板显示选项集中状态：视图模式 / 行号 / 软换行 / 换行符。
 * 面板 provide，工具条与各视图 inject 共享。
 */
import { inject, provide, reactive, type InjectionKey } from 'vue'

export interface HttpViewerState {
  /** 当前视图：'auto' | 基础视图 | 额外视图 id */
  view: string
  /** 自动模式下用户是否已手动切换（脱离自动） */
  viewOverridden: boolean
  showLineNumbers: boolean
  wordWrap: boolean
  showWhitespace: boolean
  /** 报文字号（px），作用于视图 CSS 变量 */
  fontSize: number
  /** 内置字体设置弹窗覆盖的字体族（可选） */
  fontFamily?: string
  /** 内置字体设置弹窗覆盖的行高倍数（可选） */
  lineHeight?: number
}

export interface HttpViewerStateOptions {
  view?: string
  showLineNumbers?: boolean
  wordWrap?: boolean
  showWhitespace?: boolean
  fontSize?: number
}

export const HTTP_VIEWER_STATE_KEY: InjectionKey<HttpViewerState> = Symbol('httpViewerState')

export function createHttpViewerState(options: HttpViewerStateOptions = {}): HttpViewerState {
  return reactive<HttpViewerState>({
    view: options.view ?? 'auto',
    viewOverridden: false,
    showLineNumbers: options.showLineNumbers ?? true,
    wordWrap: options.wordWrap ?? false,
    showWhitespace: options.showWhitespace ?? false,
    fontSize: options.fontSize ?? 13
  })
}

export function provideHttpViewerState(state: HttpViewerState): void {
  provide(HTTP_VIEWER_STATE_KEY, state)
}

export function useHttpViewerState(): HttpViewerState {
  const state = inject(HTTP_VIEWER_STATE_KEY)
  if (!state) throw new Error('useHttpViewerState 必须在 GHttpMessagePanel 子树内使用')
  return state
}
