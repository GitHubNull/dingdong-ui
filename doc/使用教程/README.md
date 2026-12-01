# 使用教程

本目录面向**在业务项目中消费 `dingdong-ui`** 的开发者与 AI 代理。要修改本仓库本身，请转到 [开发维护](../开发维护/README.md)。

## 双份教程

| 受众 | L1 入门 | L2 日常 | L3 进阶 |
| --- | --- | --- | --- |
| 人类开发者 | [安装与首个页面](人类/L1-安装与首个页面.md) | [布局与常用组件](人类/L2-布局与常用组件.md) | [进阶与 FAQ](人类/L3-进阶与FAQ.md) |
| AI 编程代理 | [接入速查](AI/L1-接入速查.md) | [集成配方](AI/L2-集成配方.md) | [集成陷阱与验收](AI/L3-集成陷阱与验收.md) |

## 五分钟路径

1. 安装 `dingdong-ui` 与三个 peer 依赖（`vue`、`vue-i18n`、`@remixicon/vue`）。
2. 配置 Tailwind preset 与 content，导入 `dingdong-ui/styles.css`。
3. 初始化 vue-i18n 并合并默认词条。
4. Vite 设置 `dedupe: ['vue','vue-i18n']` 与 `optimizeDeps.exclude: ['dingdong-ui']`。
5. 从 `dingdong-ui/components/<分包>/index.ts` 导入组件。

> 当前 npm `latest` 为 `0.4.0`，已包含新布局组件（`GStack`/`GGrid`/`GPageLayout`/`GViewStack`/`GSpacer`）；`0.3.1` 及更早版本不包含。

## 组件选择入口

| 需求 | 组件 | 参考 |
| --- | --- | --- |
| 一维排列/工具条 | `GStack` + `GSpacer` | [布局](../参考/布局.md) |
| 响应式卡片网格 | `GGrid` | [布局](../参考/布局.md) |
| 页面骨架（头/侧/主/脚） | `GPageLayout` | [布局](../参考/布局.md) |
| 多视图切换并保留状态 | `GViewStack` + `GViewStackItem` | [布局](../参考/布局.md) |
| 两栏拖拽分割 | `GSplitter` | [布局](../参考/布局.md) |
| 按钮/输入/下拉/开关 | `GButton`/`GInput`/`GSelect`/`GSwitch` | [基础](../参考/基础.md) |
| 表单校验/搜索/列配置 | `GForm`/`GSearchInput`/`GColumnConfigEditor` | [表单](../参考/表单.md) |
| 表格/卡片/面板/空态/虚拟列表 | `GTable`/`GCard`/`GPanel`/`GEmpty`/`GVirtualList` | [展示](../参考/展示.md) |
| 弹窗/提示/Toast/环形菜单 | `GModal`/`GMessage`/`useToast`/`GRadialMenu` | [反馈](../参考/反馈.md) |
| 标签页/分页/面包屑/抽屉 | `GTabs`/`GPagination`/`GBreadcrumb`/`GDrawer` | [导航](../参考/导航.md) |
| 数据表格（排序/过滤/编辑/冻结/虚拟滚动） | `GDataTable` + `GColumn` | [数据表格](../参考/数据表格.md) |
| 树形数据 | `GTree`/`GTreeTable` | [树与列表](../参考/树与列表.md)、[数据表格](../参考/数据表格.md) |
| 穿梭/排序列表 | `GPickList`/`GOrderList` | [树与列表](../参考/树与列表.md) |
| 组织架构 | `GOrganizationChart` | [树与列表](../参考/树与列表.md) |
| 列表/网格视图 | `GDataView` | [树与列表](../参考/树与列表.md) |
| 大列表虚拟滚动 | `GVirtualScroller`（与 `GVirtualList` 并存，新代码用前者） | [树与列表](../参考/树与列表.md) |
| 时间线 | `GTimeline` | [树与列表](../参考/树与列表.md) |
| 分页（模板化） | `GPaginator`（`GPagination` 为简版） | [导航](../参考/导航.md) |
| 标签输入 | `GInputTags` | [表单](../参考/表单.md) |
| 快捷操作按钮 | `GSpeedDial` | [反馈](../参考/反馈.md) |
| 图标 | `DdIcon` | [图标](../参考/图标.md) |

> 上表中 `GDataTable`/`GColumn`/`GColumnGroup`/`GRow`/`GTree`/`GTreeTable`/`GPickList`/`GOrderList`/`GOrganizationChart`/`GDataView`/`GVirtualScroller`/`GTimeline`/`GPaginator`/`GInputTags`/`GSpeedDial` 为 PrimeVue 复刻批次组件：已合并 main 并随分包 barrel 导出，但**尚未发布 npm**（`0.4.0` 不含），接入前需确认已发布版本。

## 说明

- 组件 API 的完整 props/emits/slots 只在 [参考](../参考/README.md) 维护；教程只给常用示例。
- 所有示例使用固定版本依赖；升级前先读发布说明与 [L3](人类/L3-进阶与FAQ.md)。
- 遇到与主项目 `GitHubNull/dingdong` 相关的问题，先看 [与主项目的关系](../项目定位/与主项目的关系.md)。