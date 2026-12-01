# DingdongUI 组件库

叮咚生态共享的 Vue 3 + TypeScript + Tailwind CSS **源码发布**组件库（npm 包名 `dingdong-ui`）。
消费方通过 Vite 编译本包 `.vue` 源码；本包无运行时依赖。

本文件只做分包索引，组件 API 以各分包 `index.ts` 与源码为准；完整参考见仓库 `doc/参考/`。

## 分包

### basic/ 基础控件

`GButton`、`GInput`、`GNumberInput`、`GTextarea`、`GSelect`、`GCheckbox`、`GRadio`、`GSwitch`。

### form/ 表单

`GForm`、`GFormItem`、`GFieldset`、`GValidation`、`GSearchInput`、`GCodeEditor`、`GColumnConfigEditor`、`GInputTags`。
`GNumberInput` 同时从本包重复导出（实现位于 `basic/`）。
`GSimpleColorPicker` 存在于源码目录，但**未从 `index.ts` 导出**。

### display/ 展示

`GCard`、`GPanel`、`GPanelHeader`、`GAccordion`、`GToolbar`、`GStatusBar`、`GTable`、`GBadge`、`GProgress`、`GAvatar`、`GEmpty`、`GSkeleton`、`GVirtualList`。
PrimeVue 复刻批次（未发布）：`GDataTable`、`GColumn`、`GColumnGroup`、`GRow`、`GTreeTable`、`GTree`、`GPickList`、`GOrderList`、`GOrganizationChart`、`GDataView`、`GVirtualScroller`、`GTimeline`。

### navigation/ 导航

`GTabs`、`GTabPanel`、`GBreadcrumb`、`GPagination`、`GPaginator`、`GDrawer`。

### layout/ 布局

`GStack`、`GGrid`、`GPageLayout`、`GViewStack`、`GViewStackItem`、`GSpacer`、`GSplitter`。
`GSplitter` 是旧的两栏拖拽分割器，不是通用布局管理器。

### feedback/ 反馈

`GModal`、`GTooltip`、`GDropdown`、`GDropdownItem`、`GRadialMenu`、`GAlert`、`GMessage`、`GLoading`、`GSpinner`、`GConfirm`、`GSpeedDial`。
`GToast` 位于源码目录，但**未从 `index.ts` 导出**，需深路径导入 `components/feedback/GToast.vue`。

### icon/ 图标

`DdIcon` 与图标注册表（`DD_ICON_NAMES`、`isDdIconName` 等）。
`DdIcon` **不在根 barrel**，从 `dingdong-ui/components/icon/index.ts` 导入。

### types/ 类型

按域拆分（`basic/form/display/navigation/feedback/layout/common`），由 `types/index.ts` 聚合，分包再导出本域类型。
`SplitterProps` 与 `GSplitter.vue` 实际 props 不完全一致，以组件源码为准。

## 使用方式

```ts
import { GButton, GInput } from 'dingdong-ui/components/basic/index.ts'
import { GForm, GFormItem } from 'dingdong-ui/components/form/index.ts'
import { GTable, GCard } from 'dingdong-ui/components/display/index.ts'
import {
  GStack, GGrid, GPageLayout, GViewStack, GViewStackItem, GSpacer
} from 'dingdong-ui/components/layout/index.ts'
```

- 目录导入必须带 `/index.ts`：`dingdong-ui/components/layout` 不会自动补全。
- 根 barrel `dingdong-ui` 可用，但会把全部组件拉入依赖；按需从分包导入。
- 消费方 Vite 需配置 `resolve.dedupe: ['vue', 'vue-i18n']` 与 `optimizeDeps.exclude: ['dingdong-ui']`。

## 设计约定

- 组件样式以 scoped CSS 为主，类名 BEM：`g-<name>`、`g-<name>__part`、`g-<name>--modifier`。
- 不运行时拼接 Tailwind 类名；枚举到 class 使用静态映射。
- 布局间距固定：`none/xs/sm/md/lg/xl = 0/4/8/16/24/32px`。
- 组件文案走 vue-i18n（`useI18n()` 的 `t`），默认词条在 `src/i18n/messages/{zh-CN,en-US}/`。
- `defineProps`/`defineEmits` 是编译器宏，不要从 `vue` 导入。
- 本库只提供通用 UI；不包含业务逻辑、IPC、store 或路由。
- 单文件 ≤500 行；组件根节点保留 class/style 透传。

## 相关文档

- 仓库根 [README](../../../README.md)：安装、配置、布局组件示例、许可与免责。
- `doc/参考/`：逐组件 props/emits/slots（仓库内）。
- `doc/使用教程/`：人类与 AI 接入教程（仓库内）。
- [DISCLAIMER.md](../../../DISCLAIMER.md)：免责声明。

## 技术栈

Vue 3（Composition API）+ TypeScript + Tailwind CSS 3 + vue-i18n 11。
peerDependencies：`vue ^3.3.4`、`vue-i18n ^11.0.0`、`@remixicon/vue ^4.6.0`。