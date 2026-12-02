# GPickList

> 穿梭框：待选/已选双面板转移，面板内排序、双侧过滤、选中态管理与响应式堆叠。源码 `src/components/ui/display/GPickList.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **一个 v-model，两段数据**：`v-model` 绑定 `[source, target]` 二元数组，整体替换保证受控一致性；选中态独立 `v-model:selection`。
- **移动按钮可定制**：四组按钮 props（`moveUpButtonProps` 等 9 组含 move-to-target/all 系列）让按钮图标/禁用态可插拔，不引入样式 API。
- **过滤与排序的组合**：`filterBy` + `filterMatchMode` + 双侧独立过滤开关；面板顺序即数据顺序，移动后 emit `reorder` 语义事件。
- **响应式**：`responsive` + `breakpoint` 窄屏堆叠为上下布局（真实浏览器验收）。

## 官方节与演示（showcase 路由 `#/picklist`）

官方 v5 共 4 节，全部 1:1 对应独立演示文件（`showcase/src/demos/picklist/`）：

| 官方节 | 演示 | 文件 | 要点 |
| --- | --- | --- | --- |
| Basic | 基础 | `PickListBasic.vue` | 双栏转移 + 全选/移动按钮 + 计数 |
| Checkbox | 复选框 | `PickListCheckbox.vue` | 复选多选后再转移 |
| Filter | 过滤 | `PickListFilter.vue` | 双栏各自过滤 |
| Template | 自定义模板 | `PickListTemplate.vue` | option 插槽渲染头像与职位卡片 |

## API 速览（详表见参考页）

- Props：`modelValue`（`[source, target]`）、`selection`、`dataKey`、`metaKeySelection`、`autoOptionFocus/focusOnHover`、`listStyle`、`responsive/breakpoint`、`scrollHeight`、`filterBy/filterLocale/filterMatchMode`、`showSourceFilter/showTargetFilter`、`sourceFilterPlaceholder/targetFilterPlaceholder`、`filterMessage/emptyFilterMessage/emptyMessage`、`striped`、`buttonProps` 及 8 组移动按钮 props。
- 事件：`update:modelValue`、`update:selection`、`selection-change`、`move-to-target/move-all-to-target/move-to-source/move-all-to-source`、`move-up/move-top/move-down/move-bottom`。
- 插槽：`sourceheader`、`targetheader`、`option`（`option/index/selected`）。

## 无障碍

- 双侧列表 `role="listbox"`/`option`；按钮组含 ariaLabel/ariaLabelledby；列表键盘 ↑/↓ + Enter/Space 选中。

## 与 PrimeVue 的差异（既定）

- 选中态用自绘视觉（checkbox 样式）而非 PrimeVue 皮肤。
- 不做：pt 透传、Aura token。
