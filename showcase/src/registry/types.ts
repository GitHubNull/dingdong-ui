import type { Component } from 'vue'

export interface ShowcaseExample {
  /** 特性节标题（如「三态排序与行过滤」） */
  title: string
  /** 作用域分组（如「选择」「排序」）；仅同组连续示例会归入同一分组标题下 */
  group?: string
  /**
   * 特性说明，支持轻量排版：空行分段落、`- ` 开头的连续行渲染为项目符号列表；
   * 反引号包住的片段与 `props="…"` / `@event` 写法自动渲染为行内代码。
   */
  description?: string
  /** 搜索关键词：英文别名、口语词、关联 props/emits 名等，供全站搜索与页内过滤命中 */
  keywords?: string[]
  /** 完整可运行 demo SFC 的动态导入 */
  component: () => Promise<{ default: Component }>
  /** 同一份 demo 的 ?raw 源码导入，保证展示代码与运行代码同源 */
  code: () => Promise<{ default: string }>
}

export interface ShowcaseEntry {
  /** 组件名，如 GDataTable */
  name: string
  /** 分类（沿用 doc/参考 分包语义）：基础/表单/展示/数据/导航/反馈/布局 */
  category: string
  /** hash 路由段，如 datatable → #/datatable */
  route: string
  /** 一句话定位 */
  intro: string
  /** 导入示例代码（纯文本展示） */
  importCode?: string
  examples: ShowcaseExample[]
}
