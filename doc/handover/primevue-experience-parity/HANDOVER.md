# PrimeVue 体验对齐：效果比对、展示站与 AI 组件文档

- 创建时间：2026-12-01
- 交接范围：对标 PrimeVue 官方站，完成三件事——①组件**实际效果**比对与进化；②参考官方示例站编排建设本库展示站；③参考官方 llms/.md 体系为每个组件编写面向 AI 编程代理的组件文档
- 当前状态：方案待实现
- 前置任务：[primevue-parity](../primevue-parity/HANDOVER.md)（12 组件 API 复刻，已完成，见其 [RESULT](../primevue-parity/RESULT-2026-12-01.md)）
- 目标读者：接手实现、测试、文档与验收的 AI 编程代理

## 1. 结论先行

前置任务只对了 PrimeVue 的**接口能力**（props/events/slots），没有对**做出来的效果**。本任务三条工作流：

| 工作流 | 目标 | 主要产出 |
| --- | --- | --- |
| WS1 效果对齐 | 逐组件打开 PrimeVue 官方页面，走查**每个官方示例**的视觉与交互效果，与本库真实浏览器并排比对，列差距清单，经用户确认后修复进化 | 差距矩阵文档 + 组件修复 + 前后对比截图 |
| WS2 展示站 | 参考 primevue.dev 组件页的展示与编排，建 `showcase/`（顶层新目录，随库提交）：左侧分类导航 + 每组件一页 + 每特性一节（标题/说明/实时演示/可展开源码），兼任功能测试床与使用教程 | `showcase/` 应用 + 示例注册协议；新增组件展示成本 = 加一个注册文件 |
| WS3 AI 组件文档 | 参考 PrimeVue 的 llms.txt / 每页 `.md` 体系，为每个组件写一页**面向 AI 编程代理**的中文文档：特性示例 + 无障碍 + API + **设计决策与禁区** | `doc/组件/<Name>.md` ×12+、`doc/llms.txt` 索引 |

用户原话要点（任务来源，不得缩水）：「参考 primevue 官方同样的组件做出来的**效果**，别只看接口能力；参考官方**示例样板页面如何展示、如何编排**，方便后续添加更多组件去展示去测试，还能当使用教程页；人家还专门给每个组件编写**专门给 AI 编程代理看的设计理念**，要学。」

## 2. 现状盘点（2026-12-01，`0.4.0` 未发布批次）

- 12 个 PrimeVue 复刻组件已落地并通过四轮审计（溢出/遮挡、渲染、14 类常见问题、Lighthouse 12 页 a11y 全 100），门禁基线：`type-check` 零错误、40 spec / 365 用例、pack 成功、lockfile 无变化。
- 已知**既定偏差**（视为已确认，不在 WS1 重复上报）：见 [RESULT 第 5 节](../primevue-parity/RESULT-2026-12-01.md)——无 PrimeVue 主题体系（pt/unstyled/design tokens）、无 PrimeIcons（用 `@remixicon/vue`）、tooltip 兜底、DataTable breakpoint 无行为等。
- 现有演示：`tmp/browser-demo/`（gitignored，单页 12 tab 平铺，无路由、无代码展示、无教程编排）——只验证了"能跑"，不是"会展示"。**它是 WS2 的素材来源，不是终点**。
- `package.json` 的 `files` 仅含 `src`、`styles.css`、`tailwind.preset.js`、`README.md`、`LICENSE`、`DISCLAIMER.md`：新增 `showcase/` 与 `doc/组件/` 不会进入 npm 产物。
- 测试/文档现状：`test/` 40 spec；`doc/参考/` 按分包聚合页（数据表格/树与列表/展示/反馈/表单/导航）；无每组件独立页。

## 3. PrimeVue 参考资源（2026-12-01 实测可用）

| 资源 | URL | 用途 |
| --- | --- | --- |
| 组件页（v5 当前站） | `https://primevue.dev/<component>` 如 `/datatable`、`/organizationchart` | WS1 效果走查的对照基准；页面按特性分节（Basic/…/Accessibility/API） |
| 每页 Markdown | 任意组件页 URL 加 `.md` 后缀，如 `https://primevue.dev/datatable.md`（实测 200） | WS1 抓官方示例清单；WS3 学页面骨架 |
| llms.txt 说明页 | `https://v4.primevue.org/llms/` | WS3 学 llms 体系组织方式 |
| llms.txt / llms-full.txt | `https://v4.primevue.org/llms/llms.txt`（实测 200） | 索引格式参考 |
| GitHub 讨论 | primefaces discussions #3942 | 背景：官方对 LLM 文档的支持 |

组件页 `.md` 的通用骨架（实测 `/organizationchart.md`）：`# 组件名` + 一句话定位 → `## <特性名>` 每节一段说明 + 完整可运行 SFC 代码（Basic/Collapsible/Controlled/Content/各 Selection 模式…）→ `## Accessibility` → `## API`（Props / PassThrough / CSS Classes / Design Tokens）。

本库 12 组件 ↔ 官方页映射：`GDataTable→/datatable`、`GTree→/tree`、`GTreeTable→/treetable`、`GPickList→/picklist`、`GOrderList→/orderlist`、`GDataView→/dataview`、`GOrganizationChart→/organizationchart`、`GPaginator→/paginator`、`GTimeline→/timeline`、`GSpeedDial→/speeddial`、`GInputTags→/inputtags`、`GVirtualScroller→/virtualscroller`。

抓取存档：把 12 个 `.md` 抓到 `tmp/primevue-ref/`（gitignored，不入库、不引用进文档正文，仅作实施参照）。

## 4. WS1：效果对齐规格

### 4.1 「对齐效果」的边界（先读，防止做过头或做不够）

- **要对齐**：交互完整性（hover/active/selected/disabled/loading/empty 各态都存在且可感知）、状态过渡与动效（展开/收起、浮层进出、选项转移、图标旋转等有 PrimeVue 同等级的 transition，时长/缓动同量级）、布局质量（间距节奏、对齐、滚动行为、响应式）、示例覆盖度（官方页演示的每个特性我们都能演示）。
- **不对齐**：Aura 主题的具体色值/圆角/阴影 token、PrimeIcons 字形、pt/unstyled 体系、Material/Ripple 指令——本库设计语言是 Tailwind + scoped CSS + remix 图标，既定偏差维持既定。
- 一句话：**对齐"行为与完成度"，不克隆"皮肤 token"**。拿不准的列入差距清单交给用户定。

### 4.2 差距矩阵（W2 产出，修复前必须经用户确认）

每组件一节，逐行一个差距项：

```text
| 组件 | 官方示例/效果点 | 官方行为（截图编号） | 本库现状（截图编号） | 差距分类 | 建议动作 |
差距分类：A=补齐（行为缺失） B=进化（有但糙：无过渡/状态不可感知/布局差） C=既定偏差（不动） D=不做（主题 token 类）
```

走查方法（每组件必做）：
1. 读 `tmp/primevue-ref/<component>.md` 列出官方示例节清单，逐节在 `primevue.dev/<component>` 实际页面操作一遍（展开/悬停/键盘/窄屏），记录效果点。
2. 在本库展示站对应页做同样操作，1440/768/375 三档宽度并排截图（截图存 `tmp/` 对应目录，命名 `<component>-<section>-<ours|prime>-<width>.png`）。
3. 填写差距矩阵。**禁止凭记忆或只看 `.md` 下结论——必须两边都实际打开操作**（本任务存在的意义就是前任只对了接口没对效果）。

### 4.3 修复要求（W3）

- 只修用户确认清单内的项；每项修复：组件源码改动 + 回归证据（单测可覆盖的进 spec；纯视觉/几何的进浏览器坐标断言）+ 前后截图。
- 动效实现遵守既有约束：CSS transition/animation 优先；**禁止 ResizeObserver/rAF 轮询**；展开收起不得引发布局抖动（参考 SpeedDial 现有 transform 方案）。
- 连接线/伪元素类几何（OrgChart、Timeline 及今后任何"线连到盒子"的组件）必须用**坐标级断言**验收：锚点中心偏差 ≤1px、线端点与目标边缘间距 ≤1px。先例见 [RESULT 缺陷 20](../primevue-parity/RESULT-2026-12-01.md)——bounding-box 扫描发现不了"线画出来了但没接到"。

## 5. WS2：展示站规格

### 5.1 定位与目录

- 新增顶层目录 `showcase/`（**用户已通过本任务批准**；落地时同步修订 `AGENTS.md` 目录约定，修订文案见 5.6）。三用：组件展示（对外观感）+ 功能测试床（浏览器验收的固定靶场）+ 使用教程（与 `doc/使用教程/` 互链）。
- 技术：Vite + Vue 3 + Tailwind，直接引用库源码（相对导入或 vite alias 指向 `src/`，与 tmp demo 同法）。**零新增依赖**：路由手写 hash（`#/datatable` 等），代码展示用 `<pre><code>` 纯文本 + 复制按钮，**不做语法高亮**（highlight.js/prism 都是新依赖，禁止）。
- `tmp/browser-demo/` 的 12 个 demo 迁移进 showcase 后，`tmp/browser-demo/` 可删除；此后浏览器验收一律打 showcase。

### 5.2 编排（参考 primevue.dev 组件页）

- 布局：左侧固定分类导航（分类沿用 `doc/参考/` 分包语义：表单/展示/数据/导航/反馈/布局/基础），右侧组件页；顶部库名 + 中英切换。窄屏（<768px）侧栏折叠为抽屉或顶部下拉。
- 组件页结构：`# 组件名` + 一句话定位 + 导入示例 → 若干**特性节**（每节：节标题、一两句说明、实时演示卡片、可折叠源码块）→ 底部链到 `doc/组件/<Name>.md` 与 `doc/参考/` 对应页。
- 每组件页的特性节**默认覆盖官方 `.md` 的示例清单**（WS1 的走查产物直接复用），确保"官方有的效果我们页面上都能现场演示"。

### 5.3 示例注册协议（可扩展性的核心）

```ts
// showcase/registry/<component>.ts —— 每组件一个文件
export default {
  name: 'GDataTable',
  category: '数据',
  route: 'datatable',
  intro: '一句话定位',
  examples: [
    {
      title: '三态排序与行过滤',
      description: '……',
      component: () => import('./demos/DataTableSortFilter.vue'),
      code: () => import('./demos/DataTableSortFilter.vue?raw')
    }
  ]
}
```

- `showcase/registry/index.ts` 汇总；路由、侧栏、页面全部由注册表驱动——**新增组件展示 = 加一个注册文件 + 若干 demo SFC**，不改框架代码。
- demo SFC 必须是完整可运行单文件（教程即代码）；`?raw` 导入保证展示代码与运行代码同源，杜绝教程代码腐烂。

### 5.4 与门禁/验收的关系

- showcase 不进 `pnpm pack`（`files` 白名单已隔离，落地时 `pnpm pack` 实测确认产物无 showcase）。
- 根 `package.json` 不加 showcase 脚本依赖；showcase 自带 `package.json` 复用根 devDependencies（vite/vue/tailwind 已在根），用 `pnpm --dir showcase dev` 启动；如需独立 lockfile 条目，**停止并向用户请示**（默认不允许动 lockfile）。
- 浏览器验收清单更新为打 showcase 对应路由；验收宽度 1440/768/375。

### 5.5 教程属性

- `doc/使用教程/` 增补一页「在线示例站」说明启动方式；`doc/参考/` 各组件节首行加"示例：showcase `#/<route>`"链接文案（写相对路由，不写 localhost 绝对地址——文档禁写本地绝对路径）。

### 5.6 AGENTS.md 目录约定修订文案（落地时应用）

```text
- `showcase/`：组件展示站（Vite 应用，展示/测试/教程三用）；不进 npm 产物；示例经注册表驱动。
```

## 6. WS3：AI 组件文档规格

### 6.1 形态

- 每组件一页：`doc/组件/<ComponentName>.md`（如 `GDataTable.md`），中文，代码标识符英文。
- 索引：`doc/llms.txt`，按 llms.txt 惯例列全组件页与关键文档链接（相对路径），供 AI 代理一次拿全入口。
- 首批覆盖 12 个复刻组件；既有老组件（GButton/GInput/GTable 等）**不在本任务范围**，但骨架要设计成老组件后续可直接补页。

### 6.2 每页骨架（对标官方 `.md`，加"给 AI 的设计理念"）

```text
# G<Name>
一句话定位 + 分包 + 导入方式
## 设计决策（给 AI 编程代理）   ← 本任务的灵魂，官方没有、我们要有
   - 结构/数据流关键不变量（例：DataTable 列注册先于首帧渲染；受控/非受控镜像只 emit 不回环）
   - 禁区清单（例：禁 ResizeObserver/rAF；禁运行时拼 Tailwind 类；筛选行与表头列必须一一对应）
   - 已知限制/既定偏差（从 RESULT 第 5 节按组件摘取）
## 特性示例（每节 = 说明 + 完整可运行 SFC，与 showcase 同源或同内容）
## 无障碍（键盘操作表 + ARIA 角色/属性）
## API（Props/Events/Slots/Expose 表——与 types/*.ts 逐字段核对，禁凭记忆）
## 相关组件与文档链接
```

- "设计决策"素材来源：[primevue-parity RESULT](../primevue-parity/RESULT-2026-12-01.md) 第 4/4.5/4.6/4.7 节缺陷记录（每条缺陷 = 一条不变量的由来）、[HANDOVER](../primevue-parity/HANDOVER.md) 第 4 节共享基座。
- API 表核对方法：逐字段对照 `src/components/ui/types/` 与组件 `withDefaults`；发现文档与实现不一致时以实现为准修文档，若实现明显违背 PrimeVue 语义则记差距清单。
- `doc/README.md` 文档地图与 `AGENTS.md` 必读顺序补 `doc/组件/` 入口。

## 7. 波次划分

| 波次 | 内容 | 收口 |
| --- | --- | --- |
| W0 准备 | 抓 12 个官方 `.md` 到 `tmp/primevue-ref/`；建差距矩阵模板 | 存档齐全 |
| W1 展示站骨架 | `showcase/` 脚手架 + 注册协议 + hash 路由 + 侧栏布局 + 代码块组件 + 迁移现有 12 demo；AGENTS.md 目录约定修订；pack 产物隔离实测 | 三档宽度可用；`pnpm pack` 产物无 showcase |
| W2 效果差距审计 | 12 组件 × 官方示例逐节双端实操比对，填差距矩阵（A/B/C/D 分类）+ 截图证据 | **用户确认矩阵后才进 W3**（防自作主张改视觉） |
| W3 效果修复 | 按确认项修复 + 回归证据 + 前后截图 | 每项有证据；门禁全绿 |
| W4 AI 组件文档 | `doc/组件/` 12 页 + `doc/llms.txt` + doc/README 与 AGENTS 入口更新 | API 表与 types 核对记录 |
| W5 收口 | 全量门禁 + showcase 1440/768/375 验收 + RESULT 文档 + handover 索引更新 | 按 AGENTS.md 回报格式汇报 |

## 8. 验收方法论（前任教训，必须继承）

1. **真实浏览器为准**：happy-dom 无布局；一切视觉/几何/响应式结论必须 Chrome DevTools MCP 实测（375 用 viewport emulate）。
2. **截图必须真的看**：每组件修复后截全页图逐元素扫视——"线连没连上、字出没出框"只有眼睛能判（缺陷 20 的教训：坐标全对的组件截图一眼穿帮，反过来 bounding-box 全绿的组件线没连上）。
3. **几何对齐用坐标断言**：锚点/端点偏差 ≤1px，不靠肉眼估。
4. **HMR 不可信**：vite 对 SFC 类型解析有缓存（barrel 类型改动可能拿到陈旧 runtime props），改完**整页刷新**再验；存疑就重启 dev server 并 curl 转换产物确认。
5. **注入式压力测试**：超长不可断 token（120 字符）、空数据、单条数据、极端 rows——每组件至少一遍。
6. **控制台零 error/warn** 才算过（Vue warn 也算缺陷）。
7. 弹层类：展开态做 `elementFromPoint` 命中 + 贴边检查；Esc/外点关闭必测。

## 9. 硬约束（沿用，违反即返工）

- 未获用户明确指令：不 commit、不 push、不打 tag、不发布 npm、不升版本；禁推 `v*` tag。
- 禁止新增第三方依赖、不动 `pnpm-lock.yaml`（showcase 同样适用；确需依赖时停下请示）。
- 禁止全局 CSS；scoped CSS + BEM `g-<name>__part--modifier`；禁运行时拼接 Tailwind 类；布局组件禁 ResizeObserver/rAF 轮询；单文件 ≤500 行。
- 禁止删除/绕过现有测试；临时产物只进 `tmp/`。
- 文档不得含凭据、token、cookie、本地绝对路径、主项目内部细节。
- 本任务允许的新增顶层目录仅 `showcase/`（用户已批准）与 `doc/组件/`；其余结构变动先请示。

## 10. 完成定义

- WS1：差距矩阵经用户确认；确认项全部修复且每项有回归证据 + 前后截图；既定偏差未被误改。
- WS2：showcase 三档宽度可用；新增一个组件的展示成本实测 = 一个注册文件；pack 产物不含 showcase；现有 12 demo 完成迁移。
- WS3：12 页组件文档 + `doc/llms.txt`；API 表与 types 逐字段核对通过；每页含"设计决策（给 AI 编程代理）"节。
- 门禁：type-check 零错误、全部 spec 绿、pack 成功、lockfile 无变化。
- 文档：RESULT-<日期>.md 记录差距矩阵、修复清单、证据索引；`doc/handover/README.md` 索引更新。
- 回报按 `AGENTS.md` 回报格式六节。

## 11. 风险与提示

- **范围蔓延**：WS1 最容易膨胀成"重写皮肤"。守住 4.1 边界，矩阵先行、确认后动手。
- **官方站改版**：`.md` 端点与页面结构以实施当日实测为准；若 404，退回抓 HTML 页面。
- **showcase 与 doc 双份示例**：靠 `?raw` 同源 + W4 要求"与 showcase 同源或同内容"控制腐烂；后续可考虑从 showcase demo 生成文档代码块（可选，不做强制）。
- **老组件**：展示站分类导航会暴露老组件无展示页的问题——本任务只管 12 个复刻组件的完整覆盖，老组件按需补占位页（标"待补"），不强行全量。
