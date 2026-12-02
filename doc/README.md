# dingdong-ui 文档中心

本目录是 `dingdong-ui` 的唯一文档入口。组件 API、项目定位、开发维护与使用教程按语义分区，并同时提供**人类版**与 **AI 编程代理版**。

## 文档地图

```text
doc/
├── README.md                          # 本页：总导航与规则
├── 项目定位/                           # 项目愿景、边界、与主项目关系（共享治理）
│   ├── README.md
│   ├── 愿景与边界.md
│   └── 与主项目的关系.md
├── 开发维护/                           # 维护本仓库的双份教程
│   ├── README.md
│   ├── 人类/{L1-快速开始,L2-日常开发,L3-架构与发布}.md
│   └── AI/{L1-上下文与约束,L2-任务手册,L3-深度参考}.md
├── 使用教程/                           # 在业务项目中消费本库的双份教程
│   ├── README.md
│   ├── 人类/{L1-安装与首个页面,L2-布局与常用组件,L3-进阶与FAQ}.md
│   └── AI/{L1-接入速查,L2-集成配方,L3-集成陷阱与验收}.md
├── 参考/                               # 组件 API 唯一事实源
│   ├── README.md
│   ├── 布局.md
│   ├── 基础.md
│   ├── 表单.md
│   ├── 展示.md
│   ├── 数据表格.md
│   ├── 树与列表.md
│   ├── 反馈.md
│   ├── 导航.md
│   └── 图标.md
├── 组件/                               # 面向 AI 的组件页：设计理念、官方节覆盖、差异与演示导航
│   └── G*.md ×12                      # （API 详表仍以 参考/ 为单一事实源）
├── llms.txt                            # AI 文档索引（组件/参考/教程/维护）
└── handover/                           # 任务交接：规格 + 实现结果
    ├── README.md
    ├── layout-components/
    │   ├── HANDOVER.md
    │   └── RESULT-2026-11-29.md
    ├── primevue-parity/
    │   ├── HANDOVER.md
    │   └── RESULT-2026-12-01.md
    └── primevue-experience-parity/
        ├── HANDOVER.md
        └── RESULT-2026-12-01.md
```

## 四条阅读路径

| 你是 | 建议顺序 |
| --- | --- |
| 人类维护者 | 本页 → [愿景与边界](项目定位/愿景与边界.md) → [L1 快速开始](开发维护/人类/L1-快速开始.md) → [L2 日常开发](开发维护/人类/L2-日常开发.md) → [L3 架构与发布](开发维护/人类/L3-架构与发布.md) |
| 人类使用方 | 本页 → [使用教程 L1](使用教程/人类/L1-安装与首个页面.md) → [L2 布局与常用组件](使用教程/人类/L2-布局与常用组件.md) → [L3 进阶与 FAQ](使用教程/人类/L3-进阶与FAQ.md) → [组件参考](参考/README.md) |
| AI 维护本仓库 | 根 [AGENTS.md](../AGENTS.md) → [AI L1 上下文与约束](开发维护/AI/L1-上下文与约束.md) → [AI L2 任务手册](开发维护/AI/L2-任务手册.md) → [AI L3 深度参考](开发维护/AI/L3-深度参考.md) → 相关 `handover/HANDOVER.md` |
| AI 接入本库 | 根 [AGENTS.md](../AGENTS.md) → [AI 接入速查](使用教程/AI/L1-接入速查.md) → [AI 集成配方](使用教程/AI/L2-集成配方.md) → [AI 集成陷阱与验收](使用教程/AI/L3-集成陷阱与验收.md) → [组件参考](参考/README.md) |

## L1 / L2 / L3 分级

- **L1 入门**：定位、安装/环境、最小可用示例、第一道门禁。目标是“能跑起来、知道去哪里查”。
- **L2 日常**：高频任务的工作流、检查清单、可复制配方、常见错误。目标是“独立完成常规改动/集成”。
- **L3 深度**：架构、发布链路、兼容矩阵、边界条件、已知坑与验收矩阵。目标是“处理非典型问题且不破坏约束”。

三级文档不重复同一份事实：L1/L2 给结论与链接，细节落到 [参考](参考/README.md) 或 [L3](开发维护/AI/L3-深度参考.md)。

## 事实优先级

发生冲突时按以下顺序取信：

1. 代码、类型、测试与 `package.json`（实现事实）
2. 根 [AGENTS.md](../AGENTS.md) 与 [开发维护/AI](开发维护/AI/L1-上下文与约束.md)（约束事实）
3. [参考](参考/README.md)（公共 API 事实）
4. 根 [README.md](../README.md)（对外承诺与安装方式）
5. [使用教程](使用教程/README.md) 与其余叙述性文档

项目意图（愿景、边界、与主项目关系）以 [项目定位](项目定位/README.md) 为准；进行中任务的范围以对应 [handover](handover/README.md) 为准。

## 单一事实源

| 事实 | 唯一维护位置 | 其他文档怎么写 |
| --- | --- | --- |
| 组件 props / emits / slots / 类型 | `doc/参考/` | 一行结论 + 相对链接 |
| 版本号、发布脚本、依赖 | `package.json` + 根 `README.md` 发布段 + 根 `CHANGELOG.md` | 文档头写“最后核对日期 + 版本”，不复制版本历史 |
| 愿景、边界、防漂移红线 | [项目定位/愿景与边界.md](项目定位/愿景与边界.md) | 链接，不另写一套 |
| 与主项目 `GitHubNull/dingdong` 的关系 | [项目定位/与主项目的关系.md](项目定位/与主项目的关系.md) | 链接 |
| 任务状态与实现结果 | [handover/README.md](handover/README.md) 与各 `HANDOVER.md` / 同目录 RESULT 文档 | 只引用，不改写规格 |
| AI 硬约束与门禁 | 根 [AGENTS.md](../AGENTS.md) 与 [开发维护/AI/L1-上下文与约束.md](开发维护/AI/L1-上下文与约束.md) | 摘要 + 链接 |

## 维护规则

- 只用**相对链接**；不写本地绝对路径、凭据、token、内部主机名或主项目内部细节。
- Markdown 单文件不超过 500 行；超出时按主题拆分并在当前 README 登记。
- 新增、移动或删除文档时，同步更新本页、所属文件夹 README 与根 `AGENTS.md` 的链接。
- 代码/API 变更与文档必须在同一变更中提交；API 变更先改 `参考/`，再改教程。
- 文档默认中文；命令、代码、类型名与 API 标识符保留英文。
- 本项目为公开仓库：示例使用公开 URL 与占位数据，不粘贴真实凭证或内部业务信息。

## 当前状态（2026-12-02）

- 版本：`0.4.0`（npm 已发布，MIT，OIDC trusted publishing）。
- 新布局组件 `GStack`、`GGrid`、`GPageLayout`、`GViewStack`、`GViewStackItem`、`GSpacer` 已随 `0.4.0` 发布到 npm；`0.3.1` 及更早版本不包含它们。
- PrimeVue 复刻批次（`GDataTable`/`GTreeTable`/`GTree`/`GPickList`/`GOrganizationChart`/`GDataView`/`GSpeedDial`/`GInputTags`/`GPaginator`/`GVirtualScroller`/`GTimeline`/`GOrderList` 及配套 `GColumn`/`GColumnGroup`/`GRow`）已在源码完成，**尚未发布 npm**；规格见 [handover/primevue-parity/HANDOVER.md](handover/primevue-parity/HANDOVER.md)。
- Showcase 官方演示对齐已完成：12 组件 163 条演示（162 官方节 1:1）、键盘导航 K1-K3、TreeTable `#paginatorcontainer`、`frozenRow` scope、`scrollHeight="flex"`；结果见 [handover/showcase-official-alignment/RESULT.md](handover/showcase-official-alignment/RESULT.md)。
- 布局任务状态见 [handover/README.md](handover/README.md)，实现结果见 [RESULT-2026-11-29.md](handover/layout-components/RESULT-2026-11-29.md)。
- 主项目迁移状态见 [与主项目的关系](项目定位/与主项目的关系.md)。