# dingdong-ui

叮咚（Dingdong）公共 Vue 3 + Tailwind 组件库。主应用、`sqlmapWebUIDDClient` 插件与后续项目统一复用同一套组件与主题。

> 本仓库是 [GitHubNull/dingdong](https://github.com/GitHubNull/dingdong) 的共享 UI 依赖，只提供通用界面能力，不包含抓包、拦截或攻击功能，也不得反向依赖主项目代码。边界与防漂移规则见 [愿景与边界](doc/项目定位/愿景与边界.md) 与 [与主项目的关系](doc/项目定位/与主项目的关系.md)。

- 组件源：`basic/`（按钮、输入、下拉、开关等）、`form/`（表单、搜索、验证、列配置、标签输入）、`display/`（表格、面板、卡片、空态、虚拟列表，以及 PrimeVue 复刻批次 GDataTable、GTreeTable、GTree、GPickList、GOrderList、GOrganizationChart、GDataView、GVirtualScroller、GTimeline）。
- 特色组件：`display/` 下还有 HTTP 报文查看器 `GHttpMessageViewer`、通用截图与标注器 `GScreenshotAnnotator`、简化版 010 风格二进制编辑查看器 `GBinaryEditor`；`feedback/`（弹窗、Toast、加载、提示、环形右键菜单、快捷操作 GSpeedDial）、`navigation/`（标签页、分页 GPagination/GPaginator、面包屑、抽屉）、`layout/`（Stack、Grid、PageLayout、ViewStack、Spacer 与 Splitter）、`icon/`（兼容转发独立图标包 `dingdong-icons`）。
- 依赖：`dingdong-icons`（dependencies，自动安装）；`vue`、`vue-i18n`、`@remixicon/vue`（peerDependencies）。
- 本包以**源码**形式发布，由消费方 Vite/`@vitejs/plugin-vue` 编译 `.vue`，因此使用方需要 Vue 3 + Vite 环境，并需自备 TypeScript（源文件包含 TS 类型）。

## 安装

```bash
pnpm add dingdong-ui vue vue-i18n @remixicon/vue
```

> 请使用与仓库 tag 对应的固定版本，不要在未验证的情况下跨 minor 漂移。

## Tailwind 配置

```js
import uiPreset from 'dingdong-ui/tailwind.preset.js'

export default {
  presets: [uiPreset],
  content: [
    './index.html',
    './src/**/*.{vue,ts}',
    './node_modules/dingdong-ui/src/components/ui/**/*.{vue,ts}'
  ]
}
```

## 样式入口

```ts
import 'dingdong-ui/styles.css'
```

或从已有 Tailwind 入口中 `@import 'dingdong-ui/styles.css';`（PostCSS/Vite 会内联 `src/assets/styles/` 下的组件层样式）。

## 使用组件

```vue
<script setup lang="ts">
import { GButton, GSearchInput } from 'dingdong-ui/components/basic/index.ts'
import { GTable, GEmpty } from 'dingdong-ui/components/display/index.ts'
import { GModal, GRadialMenu } from 'dingdong-ui/components/feedback/index.ts'
import {
  GPageLayout,
  GGrid,
  GStack,
  GSpacer,
  GViewStack,
  GViewStackItem,
  GSplitter
} from 'dingdong-ui/components/layout/index.ts'
</script>
```

> 当前 `exports` 映射不支持省略 `index.ts` 的目录导入（`dingdong-ui/components/layout` 会解析失败），请使用上面的完整路径，或直接导入具体文件（如 `dingdong-ui/components/basic/GButton.vue`）。建议按目录深路径导入，避免根 barrel 引入不需要的重型组件。

## 主题变量

组件模板使用 Tailwind 调色板类（消费方可用 CSS 变量 `--c-*` 重映射整套色板实现明暗主题），scoped 样式中的非 Tailwind 颜色使用 `rgb(var(--c-<palette>, r g b))` 浅色 fallback；报文语法高亮令牌为 `--g-http-tok-*`（缺省为浅色值，宿主可覆盖映射到自有语法高亮色）。库内不再使用 `@media (prefers-color-scheme: dark)` 局部暗块。

## 紧凑度（density）

> 紧凑度随 `0.6.0` 发布到 npm；`0.5.x` 及更早版本不包含。

所有组件支持独立 `density`，通过 padding、gap 与必要盒模型几何调整紧凑度；普通文字字号不变，未设置时保持旧外观。

- 容器五档：`tight / compact / normal / relaxed / loose`（瘦皱 / 瘦小 / 健壮 / 丰满 / 丰硕）。
- 功能与图标七档：`xxs / xs / sm / md / lg / xl / xxl`（超小 / 特小 / 小 / 中 / 大 / 特大 / 超大）。
- 容器沿组件树自动继承（含 Teleport 浮层），子组件可局部覆盖；精确设置的 padding/gap/尺寸优先于 density。

```vue
<GCard density="compact">
  <GInput />
  <GButton density="xl">局部宽松按钮</GButton>
</GCard>
```

完整契约见 [doc/参考/README.md](doc/参考/README.md#紧凑度density契约)，可运行矩阵见 showcase「紧凑度」专题。

环形右键菜单（多级同心环，中心可配置高频操作入口）：

```vue
<GRadialMenu
  :items="menuItems"
  :hub-item="mostUsedAction"
  @select="onSelect"
  @hub-select="onHubSelect"
>
  <div class="p-6 border border-dashed">在此区域右键</div>
</GRadialMenu>
```

消费方 Vite 建议：

```ts
resolve: {
  dedupe: ['vue', 'vue-i18n']
},
optimizeDeps: { exclude: ['dingdong-ui'] }
```

本包内部导入统一使用相对路径，消费方**不需要**为 `@` 配置别名。

## 布局组件

> 以下布局组件已随 `0.4.0` 发布到 npm；`0.3.1` 及更早版本不包含它们。

| 组件 | 对应 Swing 布局 | 用途 |
| --- | --- | --- |
| `GStack` | `BoxLayout` / `FlowLayout` | 一维排列、对齐、换行 |
| `GGrid` | `GridLayout` / `GridBagLayout` 常用部分 | 等宽网格、响应式列数、自动换行 |
| `GPageLayout` | `BorderLayout` | Header / Aside / Main / Footer 页面骨架 |
| `GViewStack` + `GViewStackItem` | `CardLayout` | 有状态的多视图切换 |
| `GSpacer` | `BoxLayout` 的 glue、`SpringLayout` 的简单弹性占位 | 把剩余空间撑开 |
| `GSplitter` | `JSplitPane` | 两栏拖拽分割（固定分割器，不是通用布局管理器） |

间距 `gap` 固定映射：`none / xs / sm / md / lg / xl = 0 / 4 / 8 / 16 / 24 / 32px`，默认 `md`。

页面骨架示例：

```vue
<GPageLayout aside-width="240px" aside-position="left" stack-below="md">
  <template #header>
    <header class="p-3">标题栏</header>
  </template>
  <template #aside>
    <nav class="p-3">导航 / 过滤器</nav>
  </template>
  <GGrid :cols="{ base: 1, md: 2, xl: 3 }" gap="md">
    <div v-for="item in items" :key="item.id" class="p-4">...</div>
  </GGrid>
  <template #footer>
    <footer class="p-2">状态栏</footer>
  </template>
</GPageLayout>
```

多视图示例（切换保留内部状态，`lazy` 首次进入才挂载）：

```vue
<GViewStack v-model="view" lazy>
  <GViewStackItem name="list">列表内容</GViewStackItem>
  <GViewStackItem name="detail">详情内容</GViewStackItem>
</GViewStack>
```

> 以上布局示例省略了业务状态定义（`items`、`view` 等），实际使用时在 `<script setup>` 中提供。

断点语义：

- `GPageLayout` 的 `stackBelow="sm | md | lg"` 表示**断点及以下**堆叠（`sm ≤ 640px`、`md ≤ 768px`、`lg ≤ 1024px`），`never` 不堆叠。
- `GGrid` 的响应式列数是 mobile-first：`sm ≥ 640px`、`md ≥ 768px`、`lg ≥ 1024px`、`xl ≥ 1280px`、`2xl ≥ 1536px`。

可选的 `GScrollArea`、`GGridItem` 本轮未实现；`GGridBagLayout`、`GSpringLayout`、`GAbsoluteLayout` 不在规划内。完整 props / 回退规则 / 可访问性见 [布局参考](doc/参考/布局.md)。

## PrimeVue 复刻组件

> 以下组件已随 `0.5.0` 发布到 npm；`0.4.0` 及更早版本不包含它们。API 与限制见对应参考页。

| 组件 | 对应 PrimeVue | 用途 |
| --- | --- | --- |
| `GDataTable` + `GColumn`/`GColumnGroup`/`GRow` | DataTable | 排序/过滤/分页/选择/展开/分组/编辑/列宽/重排/冻结/虚拟滚动/CSV 导出/状态持久化 |
| `GTreeTable` | TreeTable | 树形数据表格：展开、级联选择、排序、过滤 |
| `GTree` | Tree | 树：展开、三模式选择、过滤、懒加载、拖拽 |
| `GPickList` | PickList | 双栏穿梭选择 |
| `GOrderList` | OrderList | 可排序列表 |
| `GOrganizationChart` | OrganizationChart | 组织架构图 |
| `GDataView` | DataView | 列表/网格视图 + 分页 |
| `GVirtualScroller` | VirtualScroller | 大列表虚拟滚动（vertical/horizontal/both） |
| `GTimeline` | Timeline | 时间线（vertical/horizontal、多种对齐） |
| `GPaginator` | Paginator | 模板化分页器（与既有 `GPagination` 并存） |
| `GSpeedDial` | SpeedDial | 快捷操作展开按钮（8 方向 × 4 形态） |
| `GInputTags` | InputTags | 标签输入（含 typeahead 建议） |

参考页：[数据表格](doc/参考/数据表格.md)、[树与列表](doc/参考/树与列表.md)、[反馈](doc/参考/反馈.md)、[表单](doc/参考/表单.md)、[导航](doc/参考/导航.md)。

## HTTP 报文查看器

> 随 `0.7.0` 发布到 npm。API 与限制见 [展示-报文参考](doc/参考/展示-报文.md#ghttpmessageviewer)。

- `GHttpMessageViewer`：请求/响应报文成对或单面板查看，自动嗅探匹配原始/美化/十六进制/渲染视图；支持语法高亮、JSON/XML 折叠、布局切换与分栏拖拽、原始/美化编辑与撤销（Ctrl+Z/Y）、伸缩搜索栏（Ctrl+F）、右键环形编解码与 JSONPath/XPath 筛选。
- 字号支持工具条 5 档选择与 Ctrl+滚轮缩放（`wheelZoom` 默认开启，可关闭）；传入 `fontSettings`（family/size/lineHeight）时视图字号/行高跟随外部设置并在视图菜单追加「字体设置」入口（`open-font-settings`）。
- 0.10.0 扩展：按侧 `requestView / responseView` 与 `editableRequest / editableResponse`、`activeTab` v-model、`keepAlive` 保活、`extraViews / extraViewsByKind` 动态页签、`contextMenu` 策略（`library / none / custom`）、`sendTargetsByKind`、`Meta.badges`、`#banner-*` 插槽与 `getPanelState`。
- 子视图：`GHttpHexView`（列头/选区/单字节编辑/字节搜索/小地图/虚拟行）与 `GHttpRenderView`（HTML 清理预览、图片/音视频/PDF、源码高亮、缩放、gzip 解压、`services.saveFile/copyText`）在 0.10.0 升级为能力完整的独立视图。

**0.13.0 扩展**

- 选区可打印文本多色背景高亮：6 普通色 + 6 荧光色 + 自定义色，`v-model:highlights` 按请求/响应侧隔离，仅 `raw`/`pretty` 生效。
- 行号槽点击标记注释：`v-model:bookmarks`，图标/颜色可配，悬停注释提示，保留行号悬停复制。
- 统一截图入口相机按钮：竖向下拉菜单（图标 + 短文案，6 种范围）；4 个 PNG 导出入口接通自绘 Canvas 渲染（请求/响应单图、左右拼接等宽等高、上下拼接严格等宽、完整长图分块拼接，零屏幕授权弹窗）。
- 内置 `GScreenshotAnnotator` 标注弹窗：默认 `xlarge`，可最大化/还原/拖动/缩放并保持最大化；新增 `openScreenshot` / `captureScreenshot` 实例方法与 `builtinScreenshot` / `screenshotServices` / `screenshotWatermark` 等 props。
- 发送到 / 布局切换菜单项图标 + 文案，工具条下拉菜单紧凑化。

### 截图标注 GScreenshotAnnotator

- 独立标注面板（展示分包，可内嵌也可放进弹窗），底图接受 `string | Blob | HTMLCanvasElement`，也可在组件内打开/拖入本地图片。
- 12 种工具：选择编辑（全量对象选中/移动/控制点缩放/箭头端点/选项栏按对象改属性/删除/双击文字与序号/撤销重做后仍可再编辑）、方/圆框、箭头（无向/单向/双向、独立起点端头、直线/曲线/正交两折圆角折线一次拖动完成）、马赛克与涂黑、自由画笔、荧光笔（6 色色板 + 自定义色、4–48px、正片叠底透出底图文字）、文字、自增序号、橡皮擦、局部放大镜。
- 编辑辅助：撤销/重做、平铺水印（`v-model:watermark` + 密度滑块联动横纵间距）、缩放 25%–400%（按钮 / 下拉 / Ctrl·Cmd+滚轮）/ 适应窗口 / 1:1 / 回到中心。
- 对齐与导航：顶部与左侧像素标尺、参考线（拖出/拖回删除/双击删除）、全源吸附对齐线与标签（工具条开关 + Alt 临时禁用）、右下角可折叠悬浮小地图。
- 导出：另存 PNG 与复制系统剪贴板（支持 `services.saveBlob` / `copyBlob` 宿主接管），并可接收查看器拼接长图。API 详见 [展示-标注参考](doc/参考/展示-标注.md#gscreenshotannotator)。

## 代码编辑器 GCodeEditor

> 随 `0.11.0` 发布到 npm。API 与限制见 [表单参考](doc/参考/表单.md#gcodeeditor)。

- `GCodeEditor`：内建 css/js/html/vue3/go/python/json/xml 与 HTTP 报文语法高亮、软换行/横向滚动、不可打印字符、标尺列、右侧 Minimap（可点击/拖动定位，无溢出自动隐藏滑块）。
- 编辑能力：查找替换（大小写/全词/正则/选区内/自动隐藏）、可配置快捷键（撤销重做/查找替换/移动行/删除行/字号缩放）、复制粘贴与导入导出、行号悬停复制、带图标/颜色/注释标记（悬停显示注释与编辑提示）、选中文本多色背景高亮（`v-model:highlights`）、编码转换/背景高亮/二维码 5 级自定义右键菜单、字体缩放与显示设置；新增 `CodeEditorProps` 等类型导出。

## 词条（i18n）

组件使用 `ui.*` / `common.*` 词条。默认词条随包提供：

```ts
import { createI18n } from 'vue-i18n'
import { messages } from 'dingdong-ui/i18n'

const i18n = createI18n({ legacy: false, locale: 'zh-CN', fallbackLocale: 'en-US', messages })
```

消费方可在自己的词条中覆盖/扩展同名键；也可以只导入 `dingdong-ui/i18n/zh-CN/ui.json` 等单个文件。

## 图标

图标体系（`DdIcon` 367 个线性/实心图标、`resolveFasIcon`、`feedbackIconMap`、RemixIcon 转出口）已独立为 [`dingdong-icons`](https://github.com/GitHubNull/dingdong-icons) 包（`^0.6.0`），随 `dingdong-ui` 自动安装。组件内部图标已全量迁移为 `dd-*` 单色兼容组件（`src/components/ui/icon/ddCompatIcons.ts` 的 `ddMonoIconComponent` 生成，点缀色跟随 `currentColor`、默认 24px）。

尚无等价 `dd-*` 的图标保留 RemixIcon，并在 [`dingdong-icons/docs/icon-gap-list.md`](https://github.com/GitHubNull/dingdong-icons/blob/main/docs/icon-gap-list.md) 登记。

- 新代码推荐：`import { DdIcon, DD_ICON_NAMES, resolveFasIcon } from 'dingdong-icons'`。
- 兼容路径：`dingdong-ui/components/icon/index.ts` 与 `DdIcon.vue` 等原路径保留等价转发（仍不在 `dingdong-ui` 根 barrel）。
- `dingdong-icons` 的 SVG 已在发布前编译为纯 TS 字符串表，无需 `optimizeDeps.exclude`；`dingdong-ui` 自身仍以源码发布，需保持 `optimizeDeps.exclude: ['dingdong-ui']`。

## 文档

- [文档中心](doc/README.md)：阅读路径、分级说明与单一事实源
- [变更日志](CHANGELOG.md)：版本变更记录
- [项目定位](doc/项目定位/README.md)：愿景、边界、与主项目的关系
- [开发维护](doc/开发维护/README.md)：人类版与 AI 版 L1–L3
- [使用教程](doc/使用教程/README.md)：人类版与 AI 版 L1–L3
- [组件 API 参考](doc/参考/README.md)：props / emits / slots 唯一事实源
- [AI 代理入口](AGENTS.md)：硬约束、门禁与回报格式

## 本地开发

```bash
pnpm install
pnpm type-check
pnpm test
pnpm pack
```

## 发布

推送 `v*` tag 触发 CI，通过 npm Trusted Publishing（OIDC）直接发布，无需 `NPM_TOKEN`：

```bash
git tag v0.11.0
git push origin main --tags
```

前提：npm 包设置已绑定 GitHub Actions trusted publisher（`GitHubNull/dingdong-ui`，workflow `ci.yml`，允许 `npm publish`）。发布后消费方使用固定版本依赖；升级组件需在本仓库改代码、跑门禁、升版本。发布必须获得维护者的明确指令。

## 目录

```
src/components/ui/        组件分包与 types（icon/ 转发 dingdong-icons）
src/assets/styles/        Tailwind 组件层样式
src/composables/          useVirtualRows
src/i18n/messages/        默认词条（zh-CN / en-US 的 ui、common）
doc/                      分级文档（定位、开发维护、使用教程、参考、交接）
test/                     测试源码；组件示例/演示在 test/examples/<域>/
script/                   测试、编译、打包等辅助脚本
tmp/                      临时文件与截图（已 gitignore，不提交）
tailwind.preset.js        主题与工具类预设
styles.css                Tailwind 入口
AGENTS.md                 AI 代理唯一入口
LICENSE                   MIT 许可
DISCLAIMER.md             中英双语免责声明
```

## 许可与免责

- 开源许可：[MIT](LICENSE)，`Copyright (c) 2026 GitHubNull`。
- 法律免责声明：[DISCLAIMER.md](DISCLAIMER.md)（中文为便利译文，英文文本为准；不构成法律意见）。
- 摘要：本软件按“现状”提供、不附带任何担保；在最大合法范围内不承担使用导致的损失；请确保测试目标已获合法授权；Vue、Vite、Tailwind CSS、Remix Icon 等商标归各自所有者。

## 约束

- 本库只包含**通用** UI 组件与主题；业务组件、store、IPC 不应进入本库。
- 改动组件（尤其 props/事件/样式）视为公共 API 变更，需同步主应用与插件并升版本。
- 新增依赖、全局 CSS、发布链路变更必须获得维护者明确同意。