# GVirtualScroller

> 虚拟滚动器：垂直/水平/网格布局，按需渲染可视区项，支持懒加载、加载器/占位与固定尺寸窗口计算。源码 `src/components/ui/display/GVirtualScroller.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **定高窗口渲染**：`itemSize` 驱动可视窗口计算（首末索引），DOM 仅保留窗口 + `tolerance`（step）；这是性能硬约束换来的简单模型——不定高内容请包一层定高容器。
- **懒加载事件驱动**：`lazy` 时滚动到尾部触发 `lazy-load`（携带首末索引），由使用方拉取数据追加；`appendOnly` 允许只增不减。
- **滚动容器可外置**：`inline` 表示自身不滚动而监听父级滚动；`scroll` 事件透传位置。
- **加载表现可组合**：`loading`/`loaderDisabled`/`showLoader`/`showSpacer` 控制加载器与占位符，配 `loaderIcon` 自定外观。

## 官方节与演示（showcase 路由 `#/virtualscroller`）

官方 v5 共 6 节，全部 1:1 对应独立演示文件（`showcase/src/demos/virtualscroller/`）：

| 官方节 | 演示 | 文件 |
| --- | --- | --- |
| Vertical | 纵向滚动（万行产品数据） | `VirtualScrollerBasic.vue` |
| Horizontal | 横向滚动 | `VirtualScrollerHorizontal.vue` |
| Grid | 网格布局 | `VirtualScrollerGrid.vue` |
| Delay | 延迟调整（`resizeDelay`） | `VirtualScrollerDelay.vue` |
| Loading | 加载态 | `VirtualScrollerLoading.vue` |
| Lazy | 懒加载（滚动到底追加） | `VirtualScrollerLazy.vue` |

## API 速览（详表见参考页）

- Props：`items`、`itemSize`、`orientation`、`delay/resizeDelay`、`lazy`、`disabled`、`loaderDisabled/loaderIcon/showLoader/showSpacer`、`loading`、`tabindex`、`inline`、`step`、`appendOnly`、`autoSize`、`scrollHeight/scrollWidth`。
- 事件：`lazy-load`（区间，`step` 对齐且去重）、`scroll`。
- 插槽：`item`（scope：`{ item, options }`）、`loader`（scope：`{ options }`）。

## 无障碍

- 容器可设 tabindex 以键盘滚动；屏幕阅读器兼容建议使用 aria 属性或结合语义化列表内容。

## 与 PrimeVue 的差异（既定）

- 仅固定 `itemSize`（无动态测高，对齐官方实现边界）。
- 官方商城图以本地渐变缩略块等价替代。
- 不做：pt 透传、Aura token。
