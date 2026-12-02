# GOrganizationChart

> 组织架构图：树形数据自上而下渲染卡片节点，支持折叠、single/multiple/checkbox 三模式选择与连接线。源码 `src/components/ui/display/`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **节点即卡片**：每个节点渲染为等宽卡片，`labelClass` 与内容插槽定制外观；层级由 CSS 连接线表达，不用画布/SVG。
- **折叠与选择正交**：`collapsible/collapsedKeys`（树形收起）与 `selectionMode/selectionKeys`（节点选择）是两套独立受控状态；checkbox 模式同样做父子级联三态。
- **受控优先**：所有交互 emit `update:collapsedKeys`/`update:selectionKeys` 与语义事件，内部不持有事实源。

## 官方节与演示（showcase 路由 `#/organizationchart`）

官方 v5 共 7 节，全部 1:1 对应独立演示文件（`showcase/src/demos/organizationchart/`）：

| 官方节 | 演示 | 文件 |
| --- | --- | --- |
| Basic | 基础组织图 | `OrgChartBasic.vue` |
| Collapsible | 可折叠 | `OrgChartCollapsible.vue` |
| Controlled | 受控折叠（`collapsedKeys` + 全部展开/收起） | `OrgChartControlled.vue` |
| Content | 自定义节点卡片（头像色块、职位、部门徽标） | `OrgChartContent.vue` |
| Single | 单选 | `OrgChartSingle.vue` |
| Multiple | 多选 | `OrgChartMultiple.vue` |
| Checkbox | 复选框（父子级联） | `OrgChartCheckbox.vue` |

## API 速览（详表见参考页）

- Props：`value`（单根或根数组）、`selectionKeys/selectionMode`、`collapsible`、`collapsedKeys`、`selectable`、`gap`（层级间距，数字或数组）。
- 事件：`update:selectionKeys`、`update:collapsedKeys`、`node-select`/`node-unselect`。
- 插槽：默认节点插槽 scope 含 `selected/partialSelected/collapsed/toggleSelection/labelClass`；`toggleicon` 插槽定制折叠图标。

## 无障碍

- `role="tree"`/`treeitem`；节点选中态以 aria-selected 标记；折叠按钮含 aria-expanded（仅 collapsible 且有子节点时输出）。

## 与 PrimeVue 的差异（既定）

- 官方头像图片以本地首字母色块等价替代。
- 不做：pt 透传、Aura token、PrimeIcons 图标（本库自带连接线样式）。
