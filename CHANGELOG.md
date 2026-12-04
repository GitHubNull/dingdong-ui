# 变更日志

本文件记录 dingdong-ui 的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.6.0] - 2026-12-04

### Added

- 全库公共组件支持独立紧凑度 `density`：容器五档（tight / compact / normal / relaxed / loose，瘦皱 / 瘦小 / 健壮 / 丰满 / 丰硕）与功能/图标七档（xxs ~ xxl），沿组件树自动继承（含 Teleport 浮层），未设置且无祖先密度时保持旧外观；普通文字字号不随密度变化。
- `GTable` 补齐真实分页：`paginationMode="local"`（稳定行身份 → 全量排序 → 切片）与 `remote`（不重排不切片，需 `total` + 稳定唯一 `rowKey`），`current` / `pageSize` 各自受控，`page-change` 单次事务只发一次。
- 组件展示站新增「紧凑度」专题（18 节，示例与 `test/examples/` 同源）。

### Changed

- `GDataTable` 纵向滚动（`scrollable` + `scrollHeight`）时表头 sticky 吸附顶边，对齐 PrimeVue。
- `GModal` / `GConfirm` / `GDrawer` 统一接入弹层栈：焦点转移、顶层 ESC 关闭、关闭后焦点恢复与多持有者滚动锁。

### Fixed

- `GDataTable` 冻结行（`frozenValue`）滚动时随内容滚走、未真正置顶：冻结行改为独立 `tbody` 并在纵向滚动时整体 sticky 吸附于表头下方（对齐 PrimeVue），冻结行底色改为不透明避免透出下方滚动内容。
- `GRadio` 受控拒绝变更时恢复组内之前选中项（组注册表提升为模块级，修复多实例下失效）。
- `useToast` 同 id 替换时旧计时器误杀新条目：计时器按 id 管理，dismiss / clear 同步清理。
- `GDataTable` / `GTreeTable` 右键选中在 `contextMenuSelection` 未回写时不生效：内部受控镜像并在右键时同步。
- `GSpeedDial` 动作项原生 `title` 绕过 tooltip 延迟契约：移除 `title` 绑定。
- `GPanel` 无操作区插槽时不再渲染空头部操作容器；`GAccordion` 数字 0 键值的项不再丢失身份；`GAvatar` 更换 `src` 后重置加载失败态；`GProgress` 非法百分比钳制到 0~100。
- 展示站 Tree「受控展开」演示：重复点击同一按钮（展开状态未变化）也追加日志条目导致计数一直上涨，现仅在实际改写展开键集时记录。

## [0.5.0] - 2026-12-02

### Added

- 新增 12 个 PrimeVue v5 复刻组件：`GDataTable`（含 `GColumn` / `GColumnGroup` / `GRow`）、`GTreeTable`、`GTree`、`GPickList`、`GOrderList`、`GOrganizationChart`、`GDataView`、`GVirtualScroller`、`GTimeline`、`GPaginator`、`GSpeedDial`、`GInputTags`。
- 组件展示站新增上述 12 个组件的演示页（162 节，与官方示例 1:1 对齐），并补强交互、可访问性与文档参考页。
- 展示站示例卡新增官方式工具栏：代码收起/展开、代码高度切换（20rem ↔ 50rem）与一键复制。
- 新增本变更日志。

### Changed

- `GTimeline` vertical 对齐语义与 PrimeVue v5 官方一致：`align="left"`（默认）内容位于分隔线右侧、文本左对齐；`align="right"` 反之。
- 展示站右侧「本页目录」改为吸顶锁定；长目录超出视口时在目录区域内跟滚（滚动条隐藏），页面滚到底部导航仍可见。

### Fixed

- `GNumberInput` 步进按钮与输入框重叠、后缀内容（如 `kg`）被按钮遮挡。
- `GFieldset` 在 horizontal / inline 布局下子项垂直方向不对齐（`space-y` 残留 `margin-top`）。
- 展示站 Textarea / GCodeEditor / GFieldset / GVirtualScroller 横向演示未铺满父容器，Timeline 示例未按官方全宽或水平居中。
- 修正导出常量 `VERSION` 与实际发布版本不一致的问题。
