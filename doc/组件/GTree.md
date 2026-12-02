# GTree

> 树：single/multiple/checkbox 三模式选择级联、节点过滤、展开控制、拖拽排序、懒加载、加载态与节点键盘导航。源码 `src/components/ui/display/GTree.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **无 lazy 开关，事件驱动懒加载**（对齐官方 Lazy 语义）：`leaf: false` 的节点即使没有 children 也渲染展开按钮；展开时抛 `node-expand`，由使用方按需填充 children 并回写 `value`。加载期间节点置 `node.loading: true`，`loadingMode="icon"` 在 toggler 显示加载图标，`"mask"` 显示整体遮罩——组件不替你做请求。
- **受控展开/选择**：`expandedKeys`、`selectionKeys` 双受控，内部 composable 维护镜像状态；checkbox 模式做父子级联三态（checked/partialChecked）。
- **拖拽可校验**：`draggableNodes`/`droppableNodes` + scope 限定 + `validateDrop` 时由监听方调用 `accept()` 提交，drop 语义 `-1 前 / 0 内 / 1 后` 对齐官方。
- **键盘漫游**：roving tabindex 单焦点节点，方向键移动/展开，选择走既有选择逻辑且不触发 `node-click`。

## 官方节与演示（showcase 路由 `#/tree`）

官方 v5 共 17 节，全部 1:1 对应独立演示文件（`showcase/src/demos/tree/`），按 5 组归档：

| 组 | 官方节 → 演示文件 |
| --- | --- |
| 基础 | Basic → `TreeBasic.vue`；Content → `TreeContent.vue`；Toggle Indicator → `TreeToggleIndicator.vue`；Controlled（外部展开/收起按钮）→ `TreeControlled.vue` |
| 选择 | Single → `TreeSingle.vue`；Multiple → `TreeMultiple.vue`；Checkbox → `TreeCheckbox.vue`；Select All → `TreeSelectAll.vue`；Keyboard → `TreeKeyboard.vue` |
| 交互 | Filter（lenient/strict、自定义 filterBy）→ `TreeFilter.vue` |
| 数据与状态 | Lazy（node-expand + node.loading + loadingMode）→ `TreeLazy.vue`；Empty → `TreeEmpty.vue` |
| 加载 | Overlay → `TreeLoadingOverlay.vue`；Skeleton → `TreeLoadingSkeleton.vue` |
| 拖拽与事件 | Drag & Drop Single → `TreeDragDrop.vue`；Multiple → `TreeDragDropMultiple.vue`；Events（展开/选择/点击事件日志）→ `TreeEvents.vue` |

## API 速览（详表见参考页）

- Props：`value`、`expandedKeys/selectionKeys/selectionMode/metaKeySelection`、`loading/loadingIcon/loadingMode('mask'|'icon')`、`filter/filterBy/filterMode/filterPlaceholder/filterLocale`、`highlightOnSelect`、`scrollHeight`、`keyboardNavigation`、`draggableNodes/droppableNodes/draggableScope/droppableScope/validateDrop`、`ariaLabel/ariaLabelledby`。
- 事件：`update:expandedKeys`、`update:selectionKeys`、`update:value`、`node-expand/node-collapse/node-select/node-unselect/node-click`、`filter`、`node-drop/node-dragenter/node-dragleave`。
- 插槽：`default`（或按 `node.type` 的命名插槽）、`empty`。

## 键盘导航

- 默认开启；`keyboardNavigation=false` 关闭。
- 节点 roving tabindex：↑/↓ 在可见节点间移动、Home/End 首尾、→ 展开或进首个子节点、← 折叠或回父节点、Space/Enter 切换选择（不触发 `node-click`）。
- toggler / checkbox / 输入框等交互元素聚焦时节点级按键不拦截；过滤后当前节点不可见则回落到首节点。

## 无障碍

- 根 `role="tree"`，节点 `role="treeitem"` + `aria-expanded`（仅可展开节点）/`aria-selected`；toggler 有 expand/collapse 中文 aria-label；复选有 select/deselect aria-label；键盘焦点环 `:focus-visible`。

## 与 PrimeVue 的差异（既定）

- 已修复（2026-12-01 体验对齐轮）：`leaf: false` 无 children 节点此前不渲染 toggler、无法触发 lazy 展开——现在与官方一致。
- 已补齐（2026-12-02）：Keyboard / Select All / Overlay / Skeleton 均为独立演示；`keyboardNavigation` 默认开启。
- 不做：pt 透传、Aura token、PrimeIcons（icon 走自有 fas 映射）。
