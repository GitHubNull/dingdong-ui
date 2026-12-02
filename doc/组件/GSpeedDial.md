# GSpeedDial

> 悬浮动作按钮：主按钮展开多个动作项，4 种展开类型（linear/circle/semi-circle/quarter-circle）× 8 方向，遮罩、tooltip、逐级过渡延迟。源码 `src/components/ui/feedback/GSpeedDial.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/反馈](../参考/反馈.md)。

## 设计理念

- **几何纯 CSS 驱动**：方向与类型映射为静态类（DIRECTION_CLASSES 含 up-left 等 8 方向对角）；圆形排布由 `radius` + 三角函数计算点位上样式，无测量、无 rAF。
- **过渡延迟步进（对齐官方实测）**：第 n 项 `transitionDelay = n × transitionDelay`（默认 30ms）；item 过渡 transform 0.2s cubic-bezier(0.4,0,0.2,1) + opacity；展开时主按钮图标加 rotate 类（`rotateAnimation` 默认开）。
- **开合受控 + 遮罩**：`model`（visible）v-model；`mask` 渲染全屏遮罩点击收起；`hideOnClickOutside` 处理外点。
- **插槽化动作项**：`item` 插槽替换动作项外观；`button` 插槽替换主按钮；`tooltipOptions` 置真值即启用原生 title 提示（轻量实现，官方为独立 Tooltip 组件）。

## 官方节与演示（showcase 路由 `#/speeddial`）

官方 v5 共 9 节，全部 1:1 对应独立演示文件（`showcase/src/demos/speeddial/`）：

| 官方节 | 演示 | 文件 |
| --- | --- | --- |
| Basic | 基础 | `SpeedDialBasic.vue` |
| Linear | 线性 | `SpeedDialLinear.vue` |
| Circle | 圆形 | `SpeedDialCircle.vue` |
| Semi-Circle | 半圆 | `SpeedDialSemiCircle.vue` |
| Quarter-Circle | 四分之一圆 | `SpeedDialQuarterCircle.vue` |
| Transition Delay | 过渡延迟（30ms/150ms 对照） | `SpeedDialTransitionDelay.vue` |
| Template | 自定义模板（item 插槽） | `SpeedDialTemplate.vue` |
| Tooltip | 工具提示 | `SpeedDialTooltip.vue` |
| Mask | 遮罩 | `SpeedDialMask.vue` |

## API 速览（详表见参考页）

- Props：`model`、`direction`（8 方向）、`type`（linear/circle/semi-circle/quarter-circle）、`radius`、`transitionDelay`、`mask/maskStyle/maskClass`、`hideOnClickOutside`、`disabled`、`buttonClass`、`showIcon/hideIcon`、`rotateAnimation`、`tooltipOptions`、`buttonProps/actionButtonProps`、`ariaLabel/ariaLabelledby`。
- 事件：`update:model`。
- 插槽：`button`（scope：visible）、`item`（scope：item/index）。

## 无障碍

- 主按钮与动作项均为原生 button，`buttonProps` 可传 aria-label；展开态 aria-expanded 建议由使用方经 buttonProps 提供。

## 与 PrimeVue 的差异（既定）

- Tooltip 为原生 title 的轻量实现，非独立 Tooltip 组件。
- 不做：pt 透传、Aura token、PrimeIcons（icon 走自有 fas 映射）。
