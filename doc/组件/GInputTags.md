# GInputTags

> 标签输入：Enter/分隔符创建标签、粘贴拆分、数量上限与重复控制、typeahead 建议、chip 插槽。源码 `src/components/ui/form/GInputTags.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/表单](../参考/表单.md)。

## 设计理念

- **提交时机可控**：`addOnBlur`/`addOnPaste`/`addOnTab` 决定何时把草稿转成标签；`delimiter` 为自定义分隔符（默认逗号）；`allowDuplicate` 控制重复值。
- **typeahead 与自由输入并存**：`suggestions` 支持扁平字符串或分组对象（optionGroupLabel/optionGroupChildren），`delay` 防抖、`complete` 事件回传查询词供远端过滤；不选建议也可直接回车成标签。
- **上限即时反馈**：`max` 达到后拒绝新增；`minLength` 限制最短长度。
- **overlay 可定制**：`appendTo`、overlayStyle/overlayClass、empty/search 消息、`showEmptyMessage`、`fluid`；表单协议对齐 v5（`formControl` 参与原生表单提交）。

## 官方节与演示（showcase 路由 `#/inputtags`）

官方 v5 共 13 节，另保留既有 Grouped，共 14 个演示（`showcase/src/demos/inputtags/`），按 4 组归档：

| 组 | 官方节 → 演示文件 |
| --- | --- |
| 基础 | Basic → `InputTagsBasic.vue`；Delimiter → `InputTagsDelimiter.vue`；Max → `InputTagsMax.vue`；Template → `InputTagsTemplate.vue`；Typeahead → `InputTagsTypeahead.vue` |
| 行为 | Allow Duplicate → `InputTagsAllowDuplicate.vue`；Events → `InputTagsEvents.vue`；Grouped（既有示例，非官方节）→ `InputTagsGrouped.vue` |
| 状态 | Filled → `InputTagsFilled.vue`；Disabled → `InputTagsDisabled.vue`；Invalid → `InputTagsInvalid.vue` |
| 表单适配 | Float Label → `InputTagsFloatLabel.vue`（等价适配：GFormItem 浮动标签布局 + 演示 scoped 样式）；Ifta Label → `InputTagsIftaLabel.vue`（等价适配）；Forms → `InputTagsForms.vue`（GForm + GValidation） |

> 等价适配说明：官方 Float Label / Ifta Label / Forms 依赖 GFloatLabel/GIftaLabel 生态组件，本库不新增组件，演示用现有表单布局能力等价呈现。

## API 速览（详表见参考页）

- Props：`modelValue/defaultValue`、`typeahead/suggestions/optionLabel/optionDisabled/optionGroup*`、`delay`、`max/delimiter/allowDuplicate/addOnBlur/addOnPaste/addOnTab/minLength`、`placeholder/inputId/aria*`、`size/invalid/disabled/variant/fluid`、`appendTo/overlay*`、`searchMessage/emptySearchMessage/emptyMessage/showEmptyMessage`、`scrollHeight`（下拉高度）。
- 事件：`add/remove/complete/update:modelValue`。
- 插槽：`chip`（scope：value/index/remove-callback）。

## 无障碍

- 输入框与 chip 的 aria-label 可配（ariaLabel/ariaLabelledby）；invalid 时建议同时由表单框架播报错误（GFormItem）；Float/Ifta 演示的标签与输入通过 `for`/`inputId` 关联。

## 与 PrimeVue 的差异（既定）

- Float Label/Ifta Label 为外部布局能力（v5 中亦为独立组件/Fluid 体系），本组件提供 fluid；演示为等价适配。
- 不做：pt 透传、Aura token。
