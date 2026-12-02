# GOrderList

> 排序列表：选中条目后经上/顶/下/底四向按钮重排，支持过滤、多选与 header/option 插槽。源码 `src/components/ui/display/GOrderList.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **顺序即数据**：不维护内部排序字段，`v-model` 数组顺序就是展示顺序；每次移动整体替换数组并 emit `update:modelValue`，受控无歧义。
- **移动语义对齐官方**：moveUp/moveTop/moveDown/moveBottom 四动作按钮，按选中项锚点移动；无选中时按钮禁用。
- **过滤器不改变数据**：过滤仅影响可见列表，移动基于可见项与源索引映射（filterFields 可配置）。
- **插槽最小化**：`header` 放标题工具条、`option` 完全自定义行渲染。

## 官方节与演示（showcase 路由 `#/orderlist`）

官方 v5 共 4 节，全部 1:1 对应独立演示文件（`showcase/src/demos/orderlist/`）：

| 官方节 | 演示 | 文件 | 要点 |
| --- | --- | --- | --- |
| Basic | 基础 | `OrderListBasic.vue` | 四向移动重排 |
| Checkbox | 复选框 | `OrderListCheckbox.vue` | 复选后再重排 |
| Filter | 过滤 | `OrderListFilter.vue` | 过滤后重排（源索引映射） |
| Template | 自定义模板 | `OrderListTemplate.vue` | option 插槽渲染产品卡片，序号随排序更新 |

## API 速览（详表见参考页）

- Props：`modelValue`、`dataKey`、`selection`、`metaKeySelection`、`autoOptionFocus/focusOnHover`、`listStyle`、`striped`、`tabindex`、`scrollHeight`、`filter/filterPlaceholder/filterLocale/filterMatchMode/filterFields/filterMessage/emptyFilterMessage/emptyMessage`、`listAriaLabel`、`buttonProps` 及 4 组移动按钮 props。
- 事件：`update:modelValue`、`update:selection`、`reorder`、`selection-change`。
- 插槽：`header`、`option`（`option/index/selected`）。

## 无障碍

- 列表 `aria-label`（listAriaLabel）、option 选中态 aria-selected；移动按钮为原生 button 可键盘触发。

## 与 PrimeVue 的差异（既定）

- 选中视觉自绘；不做 pt/Aura。
