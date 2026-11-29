# 布局组件建设任务交接

- 更新时间：2026-11-29
- 交接范围：在 `dingdong-ui` 中新增一组轻量、CSS 原生的布局组件
- 当前状态：已实现，待验收（2026-11-29，结果见 §11）
- 当前版本：`package.json` 为 `0.3.1`，npm `latest=0.3.1`
- 当前分支基线：`main` / `ba9b144`
- 目标读者：接手实现、测试和文档更新的 AI 编程代理

## 1. 结论先行

第一版实现 5 个薄封装组件：

| 优先级 | 组件 | 对应 Swing 布局 | 用途 |
| --- | --- | --- | --- |
| P0 | `GStack` | `BoxLayout` / `FlowLayout` | 一维排列、对齐、换行 |
| P0 | `GGrid` | `GridLayout` / `GridBagLayout` 常用部分 | 等宽网格、响应式列数、自动换行 |
| P0 | `GPageLayout` | `BorderLayout` | Header/Aside/Main/Footer 页面骨架 |
| P1 | `GViewStack` + `GViewStackItem` | `CardLayout` | 有状态的多视图切换 |
| P1 | `GSpacer` | `BoxLayout` 的 glue、`SpringLayout` 的简单弹性占位 | 把剩余空间撑开 |

可选组件（有真实重复需求再做）：

- `GScrollArea`
- `GGridItem`

明确不做：

- `GGridBagLayout`
- `GSpringLayout`
- `GAbsoluteLayout`

原则：组件只做语义化 CSS 封装，不实现新的布局引擎，不使用运行时尺寸测量。除 `GViewStack` 的显示状态外，不引入 JS 布局计算。

## 2. 背景与当前实现

本库是 **Vue 3 + TypeScript + Tailwind CSS** 的源码发布组件库。消费方通过 Vite 编译 `dingdong-ui` 的 `.vue` 源码，因此：

- 不要在库内部引入构建产物或新的运行时依赖。
- 新增组件必须继续以 `.vue` 源码形式发布。
- Tailwind 类必须能被消费方的 `content` 扫描到，不能运行时拼接类名。

当前 `src/components/ui/layout/` 只有：

- `GSplitter.vue`：两栏拖拽分割，接近 Swing `JSplitPane`，不是通用布局管理器。
- `GSplitter.styles.css`
- `composables/useSplitterDrag.ts`
- `index.ts`

容易混淆的现有组件：

- `GCard`：视觉卡片容器，不是 Swing `CardLayout`。
- `GPanel`：带标题/折叠的面板容器，不负责子元素排列。
- `GFieldset`：表单分组容器，`layout` 仅控制字段的 vertical/horizontal/inline 排列。

本任务不要修改 `GSplitter` 的行为，除非发现与新增组件直接冲突的缺陷，并在回报中单独说明。

## 3. 范围

### 3.1 本任务要做

1. 在 `src/components/ui/layout/` 新增 P0、P1 组件及测试。
2. 在 `src/components/ui/types/layout.ts` 增加公开类型。
3. 在 `src/components/ui/layout/index.ts` 导出组件和类型。
4. 更新 `README.md` 的 `layout/` 说明和使用示例。
5. 跑通类型检查、单元测试和打包校验。
6. 做真实浏览器视觉验收。

### 3.2 本任务不做

- 不新增 `GridBagLayout`、`SpringLayout`、`AbsoluteLayout` 的完整克隆。
- 不接管页面滚动、路由、焦点管理、移动端抽屉等业务行为。
- 不实现拖拽、虚拟化、动画系统等额外能力。
- 不升级 Vue、Tailwind、Vite 或新增第三方依赖。
- 不自行发布 npm、不创建/推送 tag、不修改 GitHub Release。
- 不顺带修复与布局无关的存量问题。

## 4. 仓库约定与已知坑

### 4.1 文件与导出路径

| 内容 | 路径 |
| --- | --- |
| 组件源码 | `src/components/ui/layout/*.vue` |
| 组件专属样式 | 少量样式可写在 `<style scoped>`；较长时放同目录 `*.styles.css` |
| 公开类型 | `src/components/ui/types/layout.ts` |
| 分包导出 | `src/components/ui/layout/index.ts` |
| 根 barrel | `src/components/ui/index.ts`（已 `export * from './layout'`） |
| 消费方文档 | `README.md` |

组件命名使用 `G` 前缀和 PascalCase 文件名，例如 `GStack.vue`。样式类沿用现有 BEM 风格，例如 `.g-stack`、`.g-stack__item`、`.g-page-layout__main`。

库内部 import 使用相对路径，不使用 `@` 别名；README 已承诺消费方不需要配置 `@` 别名。测试文件可以使用 `@` 别名。

### 4.2 代码与样式约束

- Vue 3 `<script setup lang="ts">`。
- TypeScript `strict` 模式，禁止 `any` 扩散；公开 props 必须有明确类型。
- 单文件不超过 500 行；超限必须拆分。
- 默认不写注释；只有非显然行为或兼容性原因才写一行短注释。
- 不新增文本词条。布局组件本身不应包含业务文案；确实需要 aria 文案时再接入 `ui.*` / `common.*`。
- 使用 `scoped` 样式，不写全局选择器，不污染 `:root`。
- 动态 Tailwind 类必须通过静态映射表生成，禁止 `gap-${size}`、`grid-cols-${n}` 这类运行时拼接。
- 布局尺寸优先使用 CSS 变量、Flex/Grid 和现有 Tailwind token；不引入 CSS-in-JS。
- 根节点保留 `class`/`style` fallthrough，方便消费方覆盖布局。

### 4.3 测试约定

- 框架：Vitest + `@vue/test-utils` + `happy-dom`。
- 测试文件放在组件旁边，命名 `*.spec.ts`。
- 当前仓库有 7 个 spec，基线全部通过。
- Node 24 + happy-dom 下，Vue CJS 需要测试文件顶部的兼容 mock；参照 `src/components/ui/basic/GButton.spec.ts` 和 `src/components/ui/display/GPanelHeader.spec.ts`：

```ts
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
```

- happy-dom 不计算真实布局。单测断言 DOM、class、内联 CSS 变量、`v-show` 状态、slots 和条件渲染；几何和响应式效果放到浏览器验收。
- 不要只写快照测试；每个公开 prop 至少覆盖一个有意义的行为。

### 4.4 已知存量问题

- `src/components/ui/index.ts` 中 `VERSION = '1.9.0'`，与 `package.json` 的 `0.3.1` 不一致。这是存量问题，本任务不要顺手修改。
- 仓库根目录的 `dingdong-ui-*.tgz` 是打包产物且被 `.gitignore` 忽略；不要提交，也不要用作发布附件。
- 当前仓库为 public；不要在文档、测试或提交中加入凭据、token、cookie、内部路径等敏感内容。

### 4.5 发布禁区

- 推送 `v*` tag 会触发 GitHub Actions，通过 npm OIDC Trusted Publisher **直接发布到 npm**。
- 未获得用户明确指令，不得 commit/push/tag/release/npm publish。
- 不得移动、删除或重写 `v0.3.0`、`v0.3.1` tag。
- 新增公共组件属于 minor 变更；需要发布时建议升到 `0.4.0`，但版本号由当次发布指令决定。
- 不要修改 `.github/workflows/ci.yml` 的发布链路，除非任务明确要求。

## 5. 组件详细规格

公共说明：

- 以下 `Gap` 统一为：`none`、`xs`、`sm`、`md`、`lg`、`xl`。
- 建议映射：`0`、`4px`、`8px`、`16px`、`24px`、`32px`。
- 默认 `gap="md"`。
- 所有组件默认无 emit、无业务文案。
- 所有组件都要允许 `class`/`style` 透传。

### 5.1 P0：`GStack`

文件：`src/components/ui/layout/GStack.vue`、`GStack.spec.ts`

用途：替代重复的 flex 排列代码，覆盖 `BoxLayout` 和 `FlowLayout`。

Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `'row' \| 'column'` | `'row'` | 主轴方向 |
| `gap` | `Gap` | `'md'` | 子项间距 |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'` | `'stretch'` | 交叉轴对齐 |
| `justify` | `'start' \| 'center' \| 'end' \| 'between' \| 'around' \| 'evenly'` | `'start'` | 主轴分布 |
| `wrap` | `boolean` | `false` | 是否换行，对应 FlowLayout |
| `inline` | `boolean` | `false` | 使用 `inline-flex` 而不是 `flex` |
| `as` | `string` | `'div'` | 根语义标签，如 `section`、`nav` |

Slots：默认 slot。

行为与验收：

- `row + wrap` 时保持 gap，换行后不塌陷。
- `align`/`justify` 的每个枚举都能映射到静态 class。
- `as="nav"` 时根节点为 `<nav>`，而不是外层再包 `<div>`。
- 不在组件内设置宽高、不接管滚动。
- 测试覆盖：默认 row、column、wrap、inline、align/justify、动态 `as`、class 透传。

示例：

```vue
<GStack direction="row" gap="md" align="center" justify="between" wrap>
  <GButton>保存</GButton>
  <GSpacer />
  <GButton variant="secondary">取消</GButton>
</GStack>
```

### 5.2 P0：`GGrid`

文件：`src/components/ui/layout/GGrid.vue`、`GGrid.spec.ts`

用途：等宽网格、响应式列数、按最小宽度自动换列；覆盖 `GridLayout` 和 `GridBagLayout` 的常用部分。

Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `cols` | `number \| BreakpointCols` | `1` | 固定列数或响应式列数 |
| `minItem` | `string` | 未设置 | 设置后使用 `auto-fit`，按子项最小宽度自动换列 |
| `gap` | `Gap` | `'md'` | 行列间距 |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch'` | `'stretch'` | `align-items` |
| `as` | `string` | `'div'` | 根语义标签 |

`BreakpointCols`：

```ts
export interface BreakpointCols {
  base?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  '2xl'?: number
}
```

行为与验收：

- `cols` 为数字时，生成 `repeat(n, minmax(0, 1fr))`。
- `cols` 为对象时，使用 CSS 变量 + 组件内媒体查询实现响应式；断点与 Tailwind 默认值一致：`640/768/1024/1280/1536px`。
- 列数限制为 1 到 12 的整数；非法值回退为 1。
- 设置 `minItem` 时优先使用 auto-fit 模式，忽略 `cols`。
- auto-fit 必须使用 `minmax(min(100%, <minItem>), 1fr)`，避免窄屏横向溢出。
- `minItem` 只接受 CSS 长度（如 `18rem`、`240px`、`40ch`、`30vw`、`50%`）；非法值回退到 `16rem`。
- 不使用运行时拼接 Tailwind 类；响应式通过 CSS 变量和 scoped 媒体查询完成。
- `min-width: 0`，防止 grid 子项撑破容器。
- 跨行跨列不强制提供 `GGridItem`；允许消费方直接使用 `col-span-*` / `row-span-*`，或自定义样式。
- 测试覆盖：数字列、对象列、auto-fit、非法值回退、align、根 `as`、class 透传。

示例：

```vue
<GGrid :cols="{ base: 1, md: 2, xl: 3 }" gap="md">
  <GCard>...</GCard>
  <GCard>...</GCard>
</GGrid>

<GGrid min-item="18rem" gap="md">
  <GCard>...</GCard>
  <GCard>...</GCard>
</GGrid>
```

### 5.3 P0：`GPageLayout`

文件：`src/components/ui/layout/GPageLayout.vue`、`GPageLayout.spec.ts`

用途：页面骨架，对应 `BorderLayout` 的 Header/Aside/Main/Footer。

Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `asideWidth` | `string` | `'240px'` | 侧栏宽度，接受 CSS 长度 |
| `asidePosition` | `'left' \| 'right'` | `'left'` | 桌面端侧栏位置 |
| `stackBelow` | `'sm' \| 'md' \| 'lg' \| 'never'` | `'md'` | 低于该断点时改为上下堆叠 |

Slots：

- `header`：可选，渲染为 `<header>`。
- `aside`：可选，渲染为 `<aside>`。
- 默认 slot：渲染为 `<main>`。
- `footer`：可选，渲染为 `<footer>`。

行为与验收：

- 根节点使用纵向 Flex 或等价 Grid；建议 Flex，便于自然省略可选区域。
- 根节点 `min-height: 100%`、`min-width: 0`，不强制 `100vh`。
- 中间区域承载 aside + main；aside 使用 `flex-basis: asideWidth`，main 使用 `flex: 1 1 0` 且 `min-width: 0; min-height: 0`。
- 缺失 header/aside/footer 时不渲染空标签，也不留下空网格轨道。
- 桌面端 `asidePosition="right"` 时视觉顺序在右；DOM 中 aside 可以保持在 main 前，便于读屏顺序。
- 低于 `stackBelow` 时 aside 和 main 上下排列，aside 宽度变为 100%；`never` 不堆叠。
- 不接管滚动、不隐藏侧栏、不做移动端抽屉。需要抽屉时与现有 `GDrawer` 组合。
- 不添加 `role` 或多余 landmark；使用原生语义标签。
- 测试覆盖：四个 slot、缺失可选 slot、left/right、宽度内联样式、stack class、class 透传。

示例：

```vue
<GPageLayout aside-width="240px" aside-position="left" stack-below="md">
  <template #header>
    <GToolbar>...</GToolbar>
  </template>
  <template #aside>
    <nav>...</nav>
  </template>
  <div class="min-h-0">主内容</div>
  <template #footer>...</template>
</GPageLayout>
```

### 5.4 P1：`GViewStack` + `GViewStackItem`

文件：`GViewStack.vue`、`GViewStackItem.vue`、对应 spec。

用途：对应 `CardLayout`，在有状态的多个视图之间切换。不要命名为 `GCardStack`，避免和视觉组件 `GCard` 混淆。

`GViewStack` Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | 必填 | 当前视图名称 |
| `lazy` | `boolean` | `false` | 非激活项首次激活前不挂载 |

`GViewStackItem` Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string \| number` | 必填 | 与 `modelValue` 对应，必须唯一 |
| `as` | `string` | `'div'` | 根语义标签 |

行为与验收：

- 使用 `provide/inject` 传递当前视图和 lazy 策略，不引入全局状态。
- 父容器使用 Grid 叠放；每个 item 占据同一单元格。
- 非激活项使用 `display: none`，不是仅 `visibility: hidden`；激活项保留已挂载状态。
- `lazy=false`：所有 item 首次即挂载，非激活项隐藏。
- `lazy=true`：item 首次变为激活后才挂载；之后切换离开仍保留挂载和内部状态。
- 名称比较使用严格相等；名称缺失或找不到匹配项时不崩溃。
- 不做焦点管理，不声明 `tablist`/`tabpanel` ARIA 角色。若需要标签页语义，消费方应使用现有 `GTabs`。
- 第一版不要求过渡动画；如需 `transition="fade"`，作为可选增强，不能影响核心显示/隐藏语义。
- 测试覆盖：初始激活项可见、切换、lazy 首次挂载、切换后状态保留、缺失名称、class 透传。

示例：

```vue
<GViewStack v-model="view" lazy>
  <GViewStackItem name="list">列表内容</GViewStackItem>
  <GViewStackItem name="detail">详情内容</GViewStackItem>
</GViewStack>
```

### 5.5 P1：`GSpacer`

文件：`GSpacer.vue`、`GSpacer.spec.ts`

用途：在 Flex 布局中占据剩余空间，对应 BoxLayout 的 glue。

Props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `grow` | `number` | `1` | `flex-grow` 权重 |
| `as` | `string` | `'div'` | 根语义标签，通常无需修改 |

行为与验收：

- 根节点 `flex: <grow> 1 0%`，并设置 `min-width: 0; min-height: 0`。
- 设置 `aria-hidden="true"`，不参与可访问性树。
- 不设置固定宽高、不处理点击、不可聚焦。
- 在 row 或 column 的 `GStack` 中都能推开后续内容。
- 测试覆盖：默认 `flex-grow: 1`、自定义 grow、aria-hidden、class 透传。

示例：

```vue
<GStack direction="row" gap="sm" align="center">
  <span>左侧</span>
  <GSpacer />
  <GButton>右侧操作</GButton>
</GStack>
```

### 5.6 可选：`GScrollArea`

只有在多个页面重复出现“固定 header/footer + 中间独立滚动”时再做。

最小规格：

- Slots：`header`、默认内容、`footer`。
- Props：`height?: string`、`maxHeight?: string`。
- 内容区 `overflow: auto; min-height: 0`；header/footer 不滚动。
- 不接管滚动位置、不监听 resize、不做虚拟化；长列表继续使用 `GVirtualList`。
- 默认样式必须与 `GPanel` 区分，避免重复组件语义。

### 5.7 可选：`GGridItem`

只有当跨行跨列属性在多个业务页面反复出现时再做。

最小规格：

- Props：`colSpan?: number | 'full'`、`rowSpan?: number`、`alignSelf?`、`justifySelf?`、`as?`。
- 使用内联 Grid 属性或静态 class，不运行时拼接 Tailwind。
- 如果只是偶尔跨列，优先让子项直接使用 `col-span-*`，不增加组件。

## 6. 不建议实现及原因

| 组件 | 结论 | 原因 |
| --- | --- | --- |
| `GGridBagLayout` | 不做 | CSS Grid 的 area/span/minmax/对齐已覆盖多数场景；完整复刻 constraints 会显著增加 API 和维护成本 |
| `GSpringLayout` | 不做 | CSS 不是约束求解器，没有等价的弹簧模型；简单弹性用 Flex/Grid，复杂约束交给业务 JS |
| `GAbsoluteLayout` | 不做 | 普通页面使用绝对定位即可；只在画布/编辑器类需求中考虑，且不应成为通用布局组件 |

## 7. 实施顺序

1. 阅读本文件、`README.md`、`src/components/ui/layout/` 和现有 spec。
2. 跑基线：`pnpm type-check && pnpm test`，确认 7 个现有 spec 全绿。
3. 在 `src/components/ui/types/layout.ts` 增加 `LayoutGap`、`BreakpointCols`、各组件 props 类型。
4. 实现 P0：`GStack`、`GGrid`、`GPageLayout`，每完成一个补对应 spec。
5. 实现 P1：`GViewStack` + `GViewStackItem`、`GSpacer`。
6. 更新 `src/components/ui/layout/index.ts` 导出。
7. 更新 `README.md`：`layout/` 说明、导入示例、Tailwind 消费注意事项。
8. 运行完整门禁：`pnpm type-check && pnpm test && pnpm pack`。
9. 做真实浏览器视觉验收，清理临时 demo 和 dev server。
10. 按第 9 节格式回报；未获用户明确指令不要提交、推送、打 tag 或发布。

## 8. 验收标准

### 8.1 自动门禁

```bash
pnpm type-check
pnpm test
pnpm pack
```

要求：

- 零 TypeScript 错误。
- 所有新旧 spec 通过。
- `pnpm pack` 成功，新增 `.vue`、类型和 README 进入 tarball。
- 不新增依赖，`pnpm-lock.yaml` 无变化。

### 8.2 单元测试矩阵

| 组件 | 必测 |
| --- | --- |
| `GStack` | 方向、gap、align/justify、wrap、inline、`as`、class 透传 |
| `GGrid` | 固定列、响应式列、auto-fit、非法值回退、align、`as` |
| `GPageLayout` | 四个 slot、可选 slot、left/right、宽度、stack 模式 |
| `GViewStack` | 激活显示、切换、lazy、状态保留、无效名称 |
| `GSpacer` | grow、aria-hidden、flex 样式 |

### 8.3 浏览器视觉验收

happy-dom 不能验证真实几何。必须用真实浏览器检查并保留证据：

- 1440px：三栏页面骨架、Grid 多列、Stack 对齐。
- 768px：`GPageLayout` 在 `stackBelow="md"` 时应堆叠；Grid 响应式列数正确。
- 375px：Grid auto-fit 不横向溢出；`GStack` wrap 正常；aside 全宽。
- `GViewStack`：切走后状态保留；`lazy` 首次进入才加载。
- `GSpacer`：在行/列方向都能正确推开内容。

视觉验收可用临时 demo；不要提交临时 demo、截图或 dev server 配置，除非用户明确要求保留。

### 8.4 完成定义

- 代码、类型、导出、README、测试都已完成。
- 自动门禁全部通过。
- 真实浏览器验收通过。
- 未修改 `GSplitter` 行为，未影响现有组件。
- 回报中明确“已实现 / 未实现 / 可选未做”的范围，不能把可选组件说成已完成。

## 9. 交接回报格式

完成后向用户报告：

1. 改动文件列表。
2. 每个组件的最终 API（与本文档的差异必须列出）。
3. 三条门禁命令的结果。
4. 浏览器验收的宽度、场景和结论。
5. 未完成项/可选组件状态。
6. 是否已提交、是否已发布（默认都应为“未”）。

## 10. 禁止事项

- 禁止在未获明确授权时 commit、push、创建 tag 或发布 npm。
- 禁止推送 `v*` tag；它会自动触发 npm 发布。
- 禁止移动/删除 `v0.3.0`、`v0.3.1` tag 或 npm 版本。
- 禁止修改发布凭据、GitHub Secret、npm Trusted Publisher。
- 禁止新增第三方依赖或全局 CSS。
- 禁止在新布局组件中使用 ResizeObserver、元素尺寸测量或 `requestAnimationFrame` 轮询。
- 禁止运行时拼接 Tailwind 类名。
- 禁止把 `GCard` 当作 `CardLayout`，也禁止新增与 `GCard` 语义冲突的 `GCardStack` 名称。
- 禁止删除或绕过现有测试；失败必须先定位原因。
- 禁止提交临时 demo、截图、tarball、日志或 dev server 配置。

## 11. 实现结果（2026-11-29）

状态：**已完成，随 `v0.4.0` 发布（2026-11-29）**。

完整结果（改动文件、API 差异、门禁、浏览器验收、未完成项）见 [RESULT-2026-11-29.md](RESULT-2026-11-29.md)。

- `GSplitter` 未修改；`GScrollArea` / `GGridItem` 未实现；新布局组件已随 `v0.4.0` 发布到 npm。
- 2026-11-29 目录约定更新：测试源码迁至 `test/<分包>/`，示例/演示源码放 `test/examples/<域>/`，临时产物放 `tmp/`（已 gitignore）；组件源码仍在 `src/`。后续任务按此约定，不再把 spec 放在组件旁。