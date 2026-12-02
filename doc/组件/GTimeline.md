# GTimeline

> 时间线：垂直/水平排布事件，left/right/alternate 对齐，marker/opposite/content 三插槽定制，交互式事件流。源码 `src/components/ui/display/GTimeline.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **数据模型极薄**：`value` 为任意事件数组，`align`/`layout` 决定几何排布，内容表达全部交给插槽——组件不做业务语义（日期格式、卡片结构由使用方决定）。
- **几何口径（实测对齐官方）**：marker 16px 白底 2px #e2e8f0 边框；连接线 2px flexGrow 1；内容区 padding 0 14px。
- **对齐组合正交**：`layout: vertical|horizontal` × `align: left|right|alternate` 全组合可用；水平窄屏横向滚动。

## 官方节与演示（showcase 路由 `#/timeline`）

官方 v5 共 7 节，全部 1:1 对应独立演示文件（`showcase/src/demos/timeline/`）：

| 官方节 | 演示 | 文件 |
| --- | --- | --- |
| Basic | 基础时间线 | `TimelineBasic.vue` |
| Alignment | 对齐方式（左右） | `TimelineAlignment.vue` |
| Opposite | 左右交替（opposite 插槽） | `TimelineOpposite.vue` |
| Horizontal | 横向时间线 | `TimelineHorizontal.vue` |
| Custom | 自定义模板（content/opposite/marker） | `TimelineCustom.vue` |
| Interactive | 交互式（点击展开详情） | `TimelineInteractive.vue` |
| Activity | 活动记录（头像色块 + 相对时间） | `TimelineActivityFeed.vue` |

## API 速览（详表见参考页）

- Props：`value`、`align`（'left' | 'right' | 'alternate' | 'top' | 'bottom'）、`layout`（'vertical' | 'horizontal'）、`dataKey`。
- 插槽：`marker`、`opposite`、`content`（scope：`item/index`）。

## 无障碍

- 语义列表结构（ol/li）；装饰性 marker 不承载交互；Interactive 演示的点击项为 button 并带 aria-expanded。

## 与 PrimeVue 的差异（既定）

- Interactive 为讲解式交互演示（官方亦为 demo 级组合，组件本身纯展示）。
- 不做：pt 透传、Aura token。
