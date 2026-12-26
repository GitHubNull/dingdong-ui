import type { ShowcaseEntry } from './types'
import button from './button'
import input from './input'
import numberinput from './numberinput'
import numberPad from './number-pad'
import textarea from './textarea'
import select from './select'
import checkbox from './checkbox'
import radio from './radio'
import switchEntry from './switch'
import paginator from './paginator'
import speeddial from './speeddial'
import timeline from './timeline'
import inputtags from './inputtags'
import orderlist from './orderlist'
import picklist from './picklist'
import datatable from './datatable'
import tree from './tree'
import treetable from './treetable'
import dataview from './dataview'
import organizationchart from './organizationchart'
import virtualscroller from './virtualscroller'
import form from './form'
import formItem from './form-item'
import fieldset from './fieldset'
import validation from './validation'
import searchInput from './search-input'
import codeEditor from './code-editor'
import httpMessageViewer from './http-message-viewer'
import screenshotAnnotator from './screenshot-annotator'
import binaryEditor from './binary-editor'
import columnConfigEditor from './column-config-editor'
import card from './card'
import panel from './panel'
import accordion from './accordion'
import toolbar from './toolbar'
import statusBar from './status-bar'
import table from './table'
import badge from './badge'
import progress from './progress'
import avatar from './avatar'
import empty from './empty'
import skeleton from './skeleton'
import virtualList from './virtual-list'
import tabs from './tabs'
import breadcrumb from './breadcrumb'
import pagination from './pagination'
import drawer from './drawer'
import modal from './modal'
import tooltip from './tooltip'
import dropdown from './dropdown'
import radialMenu from './radial-menu'
import modeDial from './mode-dial'
import alert from './alert'
import message from './message'
import loading from './loading'
import spinner from './spinner'
import confirm from './confirm'
import splitter from './splitter'
import stack from './stack'
import grid from './grid'
import pageLayout from './page-layout'
import viewStack from './view-stack'
import spacer from './spacer'
import ddIcon from './dd-icon'
import density from './density'
import { demoThumbs } from './catalog'
import type { ThumbKind } from './thumbs'

// 新增组件展示 = 在 registry/ 下加一个 <component>.ts 并在此 import 注册，
// 路由、侧栏、页面全部由注册表驱动，无需改框架代码。
const entries: ShowcaseEntry[] = [
  button,
  input,
  numberinput,
  numberPad,
  textarea,
  select,
  checkbox,
  radio,
  switchEntry,
  form,
  formItem,
  fieldset,
  validation,
  searchInput,
  codeEditor,
  httpMessageViewer,
  screenshotAnnotator,
  binaryEditor,
  columnConfigEditor,
  paginator,
  speeddial,
  timeline,
  inputtags,
  orderlist,
  picklist,
  datatable,
  tree,
  treetable,
  dataview,
  organizationchart,
  virtualscroller,
  card,
  panel,
  accordion,
  toolbar,
  statusBar,
  table,
  badge,
  progress,
  avatar,
  empty,
  skeleton,
  virtualList,
  tabs,
  breadcrumb,
  pagination,
  drawer,
  modal,
  tooltip,
  dropdown,
  radialMenu,
  modeDial,
  alert,
  message,
  loading,
  spinner,
  confirm,
  splitter,
  stack,
  grid,
  pageLayout,
  viewStack,
  spacer,
  ddIcon,
  density
]

export const showcaseEntries: readonly ShowcaseEntry[] = entries

export function findEntry(route: string): ShowcaseEntry | undefined {
  return entries.find((e) => e.route === route)
}

/** 侧栏分类顺序（沿用 doc/参考 分包语义） */
export const categoryOrder = ['基础', '表单', '展示', '数据', '导航', '反馈', '布局', '图标', '专题'] as const

export function groupedEntries(): Array<{ category: string; items: ShowcaseEntry[] }> {
  return categoryOrder
    .map((category) => ({ category, items: entries.filter((e) => e.category === category) }))
    .filter((g) => g.items.length > 0)
}

/** 组件目录项：演示页组件统一成同一张卡片 */
export interface CatalogComponent {
  name: string
  category: string
  route: string
  intro: string
  thumb: ThumbKind
  entry?: ShowcaseEntry
}

export const catalogComponents: CatalogComponent[] = entries
  .map((e) => ({
    name: e.name,
    category: e.category,
    route: e.route,
    intro: e.intro,
    thumb: demoThumbs[e.name] ?? ('generic' as ThumbKind),
    entry: e
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

export function findCatalog(route: string): CatalogComponent | undefined {
  return catalogComponents.find((c) => c.route === route)
}

export function catalogGroups(): Array<{ category: string; items: CatalogComponent[] }> {
  return categoryOrder
    .map((category) => ({ category, items: catalogComponents.filter((c) => c.category === category) }))
    .filter((g) => g.items.length > 0)
}
