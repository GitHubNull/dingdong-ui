# 组件 API 参考

本目录是组件公共 API 的**唯一事实源**：props、默认值、emits、slots、类型与已登记的限制以这里为准。教程与 README 只给结论和链接，不重复完整表格。

> 最后核对：2026-12-01（`dingdong-ui@0.4.0` 源码 + PrimeVue 复刻批次；复刻批次组件尚未发布 npm，见各页说明）。

## 通用约定

- **导入**：从分包入口导入，如 `dingdong-ui/components/basic/index.ts`；目录导入必须带 `index.ts`（exports 不会自动补）。
- **根 barrel**：`dingdong-ui` 汇总 basic/form/display/navigation/layout/feedback/types，但**不含 icon**，也不建议用于生产（会拉入全部组件）。
- **class/style**：组件根节点透传 class/style；布局覆盖优先用 props，其次内联 style。
- **无全局注册**：没有 `install`；全部具名导入。
- **i18n**：使用文案的组件要求项目已安装并 provide `vue-i18n`；词条来自 `dingdong-ui/i18n`。
- **类型**：公共类型从 `dingdong-ui/components/<分包>/index.ts` 或 `dingdong-ui` 根 barrel 导入；类型与组件实际 props 有差异时，以组件源码为准。
- **可访问性**：组件只提供基础语义；业务侧需补充 `aria-label`、焦点管理与键盘路径。
- **版本**：`0.4.0` 是当前 npm 版本，已包含新布局组件；PrimeVue 复刻批次（`GDataTable` 等 12 组件）在源码中可用、尚未发布。

## 分包索引

| 分包 | 入口 | 组件 |
| --- | --- | --- |
| 基础 | `components/basic/index.ts` | `GButton`、`GInput`、`GNumberInput`、`GTextarea`、`GSelect`、`GCheckbox`、`GRadio`、`GSwitch` |
| 表单 | `components/form/index.ts` | `GForm`、`GFormItem`、`GFieldset`、`GValidation`、`GNumberInput`（再导出）、`GSearchInput`、`GCodeEditor`、`GColumnConfigEditor`、`GInputTags` |
| 展示 | `components/display/index.ts` | `GCard`、`GPanel`、`GAccordion`、`GToolbar`、`GStatusBar`、`GTable`、`GBadge`、`GProgress`、`GAvatar`、`GEmpty`、`GSkeleton`、`GPanelHeader`、`GVirtualList`、`GVirtualScroller`、`GTimeline`、`GOrderList`、`GDataView`、`GColumn`、`GColumnGroup`、`GRow`、`GDataTable`、`GTree`、`GTreeTable`、`GPickList`、`GOrganizationChart` |
| 反馈 | `components/feedback/index.ts` | `GModal`、`GTooltip`、`GDropdown`、`GDropdownItem`、`GRadialMenu`、`GAlert`、`GMessage`、`GLoading`、`GSpinner`、`GConfirm`、`GSpeedDial` |
| 导航 | `components/navigation/index.ts` | `GTabs`、`GTabPanel`、`GBreadcrumb`、`GPagination`、`GPaginator`、`GDrawer` |
| 布局 | `components/layout/index.ts` | `GSplitter`、`GStack`、`GGrid`、`GPageLayout`、`GViewStack`、`GViewStackItem`、`GSpacer` |
| 图标 | `components/icon/index.ts` | `DdIcon` 与图标注册常量（不在根 barrel） |

## 导出状态提醒

- `GButtonGroup`（`basic/GButtonGroup.vue`）文件存在但**未从 basic 导出**；需要时深路径导入，API 未纳入本参考。
- `GSimpleColorPicker`（`form/GSimpleColorPicker.vue`）文件存在但**未从 form 导出**，库内无引用。
- `GToast`（`feedback/GToast.vue`）文件存在但**未从 feedback 导出**；使用 `dingdong-ui/components/feedback/GToast.vue` 深路径 + `useToast`。
- `GNumberInput` 同时从 basic 与 form 导出，是同一文件，不是两个组件。
- `UploadFile` 类型已导出，但 basic/form 均无上传组件。
- `NotificationItem`/`NotificationAction` 已从 feedback 导出，但无通知组件实现。
- `TreeNode` 已由 `GTree`/`GTreeTable` 使用；`TreeProps`（display.ts 旧 Ant 风格）/`DescriptionItem`/`StepItem`/`MenuItem` 有类型无组件。

## 类型差异警告

以下类型与实际组件不一致，写代码时以组件 `defineProps` 为准：

| 类型 | 差异 |
| --- | --- |
| `ButtonProps` | 组件实际是 `variant` + `xs~xl`，与类型字段不同 |
| `SplitterProps` | 与 `GSplitter.vue` 的 props/emits 不一致 |
| `BreadcrumbItem` | 类型是 `title/path`，组件实际用 `label/to/href` |
| `TableProps` | 落后于 `GTable` 实际 props |
| `AccordionItem` | 类型版 `key` 必填，SFC 内部版可选 |

## 分区参考

- [布局](布局.md)：`GSplitter` 与 5 个新布局组件、断点、回退规则、未实现项
- [基础](基础.md)：按钮、输入、数字输入、文本域、下拉、复选框、单选框、开关
- [表单](表单.md)：表单容器、表单项、字段组、校验、搜索、代码编辑器、列配置、标签输入（GInputTags）
- [展示](展示.md)：卡片、面板、手风琴、工具条、状态栏、表格、徽章、进度、头像、空态、骨架、虚拟列表
- [数据表格](数据表格.md)：`GDataTable`、`GColumn`/`GColumnGroup`/`GRow`、`GTreeTable`（PrimeVue 全量复刻）
- [树与列表](树与列表.md)：`GTree`、`GOrganizationChart`、`GPickList`、`GOrderList`、`GVirtualScroller`、`GTimeline`、`GDataView`
- [反馈](反馈.md)：弹窗、提示、下拉菜单、环形菜单、快捷操作（GSpeedDial）、警告、消息、加载、Spinner、确认框、Toast
- [导航](导航.md)：标签页、面包屑、分页（GPagination 与 GPaginator）、抽屉
- [图标](图标.md)：DdIcon、图标名、变体与解析规则