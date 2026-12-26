# 组件 API 参考

本目录是组件公共 API 的**唯一事实源**：props、默认值、emits、slots、类型与已登记的限制以这里为准。教程与 README 只给结论和链接，不重复完整表格。

> 最后核对：2026-12-20（`dingdong-ui@0.9.1`，依赖 `dingdong-icons ^0.5.0` 并完成 RemixIcon → `dd-*` 单色兼容组件全量迁移）。

## 通用约定

- **导入**：从分包入口导入，如 `dingdong-ui/components/basic/index.ts`；目录导入必须带 `index.ts`（exports 不会自动补）。
- **根 barrel**：`dingdong-ui` 汇总 basic/form/display/navigation/layout/feedback/types，但**不含 icon**，也不建议用于生产（会拉入全部组件）。
- **class/style**：组件根节点透传 class/style；布局覆盖优先用 props，其次内联 style。
- **无全局注册**：没有 `install`；全部具名导入。
- **i18n**：使用文案的组件要求项目已安装并 provide `vue-i18n`；词条来自 `dingdong-ui/i18n`。
- **类型**：公共类型从 `dingdong-ui/components/<分包>/index.ts` 或 `dingdong-ui` 根 barrel 导入；类型与组件实际 props 有差异时，以组件源码为准。
- **可访问性**：组件只提供基础语义；业务侧需补充 `aria-label`、焦点管理与键盘路径。
- **版本**：`0.9.1` 是当前 npm 版本（图标体系独立为 `dingdong-icons` 并保留兼容转发；组件与展示站图标迁移为 `dd-*` 单色兼容组件；含 PrimeVue 复刻组件、全库紧凑度 density、缺陷修复与 `GHttpMessageViewer` 报文查看器批次）。

## 紧凑度（density）契约

所有公共组件接受独立 `density`，通过 padding、gap 与必要盒模型几何调整紧凑度；**不使用 transform/zoom 整体缩放，普通文字字号不随 density 改变**（纯图标图形尺寸除外）。未设置且无祖先密度时保持旧外观。

| 容器值 | 中文名 | 后代功能组件映射 |
| --- | --- | --- |
| `tight` | 瘦皱 | `xxs` |
| `compact` | 瘦小 | `sm` |
| `normal` | 健壮 | `md` |
| `relaxed` | 丰满 | `lg` |
| `loose` | 丰硕 | `xxl` |

功能/图标七档：`xxs / xs / sm / md / lg / xl / xxl`（超小/特小/小/中/大/特大/超大）。

- **继承**：容器沿 Vue 逻辑树向内部组件提供密度（Teleport 浮层同样继承）；内部传递原始七档等级，不会在容器边界丢档（如 `xs` 不会被映射成 `sm`）；动态修改/移除 density 响应式恢复继承或旧外观；非法运行时输入回退到继承值。
- **逐属性优先级**：调用方精确设置（padding/gap/宽高/rowHeight/itemSize 等）＞ 本组件显式 density ＞ 显式旧空间选项（compact/compactHeader/空间 variant，仅限其作用区域）＞ 继承 density ＞ 原默认。显式 `false`/`0`/`none` 与未传严格区分。
- **size 职责保留**：size 继续控制字体、Modal 外宽等原有职责；没有 density 时其旧间距行为完整保留。
- **分类**：容器五档——GCard、GPanel、GAccordion、GToolbar、GStatusBar、GTable、GPanelHeader、GTimeline、GForm、GFormItem、GFieldset、GValidation、GModal、GDropdown、GConfirm、GTabs、GTabPanel、GDrawer、GSplitter、GStack、GGrid、GPageLayout、GViewStack、GViewStackItem、GSpacer、GVirtualList、GVirtualScroller、GOrderList、GDataView、GDataTable、GTree、GTreeTable、GPickList、GOrganizationChart（GColumn/GColumnGroup/GRow 落实至实际单元格）。功能/图标七档——其余组件与 DdIcon。
- **特殊几何**：GSpacer 五档为 flex 主轴最小占位（2/4/8/12/16px），空间充裕时仍按 grow 分配；虚拟滚动未显式步长且启用密度时按 32/44/64/76/100px 有效行高；GSpeedDial/GRadialMenu 的按钮盒、半径与间距同步使用有效几何，显式 radius 等优先。

```vue
<GCard density="compact">
  <GInput />
  <GButton density="xl">局部宽松按钮</GButton>
</GCard>
<GSpinner density="sm" />
```

可运行矩阵见 showcase「紧凑度」专题（`#/density`）。

## 分包索引

| 分包 | 入口 | 组件 |
| --- | --- | --- |
| 基础 | `components/basic/index.ts` | `GButton`、`GInput`、`GNumberInput`、`GNumberPad`、`GTextarea`、`GSelect`、`GCheckbox`、`GRadio`、`GSwitch` |
| 表单 | `components/form/index.ts` | `GForm`、`GFormItem`、`GFieldset`、`GValidation`、`GNumberInput`（再导出）、`GSearchInput`、`GCodeEditor`、`GColumnConfigEditor`、`GInputTags` |
| 展示 | `components/display/index.ts` | `GCard`、`GPanel`、`GAccordion`、`GToolbar`、`GStatusBar`、`GTable`、`GBadge`、`GProgress`、`GAvatar`、`GEmpty`、`GSkeleton`、`GPanelHeader`、`GVirtualList`、`GVirtualScroller`、`GTimeline`、`GOrderList`、`GDataView`、`GColumn`、`GColumnGroup`、`GRow`、`GDataTable`、`GTree`、`GTreeTable`、`GPickList`、`GOrganizationChart`、`GHttpMessageViewer`（见 [展示-报文](展示-报文.md)）、`GScreenshotAnnotator`（见 [展示-标注](展示-标注.md)）、`GBinaryEditor`（见 [展示-二进制](展示-二进制.md)） |
| 反馈 | `components/feedback/index.ts` | `GModal`、`GTooltip`、`GDropdown`、`GDropdownItem`、`GRadialMenu`、`GModeDial`、`GAlert`、`GMessage`、`GLoading`、`GSpinner`、`GConfirm`、`GSpeedDial` |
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

以下历史差异已在紧凑度批次修正：`ButtonProps`（variant + xs~xl）、`SplitterProps`、`BreadcrumbItem`（label/to/href）、`TableProps`（含真实分页字段）、`AccordionItem`（key 可选）。`TreeProps`（display.ts 旧 Ant 风格）/`DescriptionItem`/`StepItem`/`MenuItem` 仍有类型无对应组件实现，不要按类型臆造用法。

## 分区参考

- [布局](布局.md)：`GSplitter` 与 5 个新布局组件、断点、回退规则、未实现项
- [基础](基础.md)：按钮、输入、数字输入、文本域、下拉、复选框、单选框、开关
- [表单](表单.md)：表单容器、表单项、字段组、校验、搜索、代码编辑器、列配置、标签输入（GInputTags）
- [展示](展示.md)：卡片、面板、手风琴、工具条、状态栏、表格、徽章、进度、头像、空态、骨架、虚拟列表
- [展示-报文](展示-报文.md)：`GHttpMessageViewer` 及子组件（搜索替换、Header/Body 显示增强、截图导出）
- [展示-标注](展示-标注.md)：`GScreenshotAnnotator` 全量标注能力
- [展示-二进制](展示-二进制.md)：`GBinaryEditor`（010 风格二进制编辑查看器）
- [数据表格](数据表格.md)：`GDataTable`、`GColumn`/`GColumnGroup`/`GRow`、`GTreeTable`（PrimeVue 全量复刻）
- [树与列表](树与列表.md)：`GTree`、`GOrganizationChart`、`GPickList`、`GOrderList`、`GVirtualScroller`、`GTimeline`、`GDataView`
- [反馈](反馈.md)：弹窗、提示、下拉菜单、环形菜单、快捷操作（GSpeedDial）、警告、消息、加载、Spinner、确认框、Toast
- [导航](导航.md)：标签页、面包屑、分页（GPagination 与 GPaginator）、抽屉
- [图标](图标.md)：DdIcon、图标名、变体与解析规则