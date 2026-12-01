# 开发维护

本目录面向**修改本仓库**的人与 AI 代理。消费方接入教程见 [使用教程](../使用教程/README.md)，组件 API 事实见 [参考](../参考/README.md)。

## 双份文档

| 受众 | L1 入门 | L2 日常 | L3 深度 |
| --- | --- | --- | --- |
| 人类维护者 | [快速开始](人类/L1-快速开始.md) | [日常开发](人类/L2-日常开发.md) | [架构与发布](人类/L3-架构与发布.md) |
| AI 编程代理 | [上下文与约束](AI/L1-上下文与约束.md) | [任务手册](AI/L2-任务手册.md) | [深度参考](AI/L3-深度参考.md) |

- L1：环境、门禁、目录结构、第一次改动。
- L2：新增组件/修改 API 的完整工作流、测试与文档同步。
- L3：发布链路、布局实现细节、兼容矩阵、已知坑。

## 进行中任务

- [handover/primevue-parity](../handover/primevue-parity/HANDOVER.md)：PrimeVue v5 复刻批次（GDataTable/GTree/GPaginator/GSpeedDial/GInputTags 等）；规格已就绪，结果文档 `RESULT-2026-12-01.md` 待补；新组件**尚未发布 npm**（`0.4.0` 不含）。
- 新参考页（编写中）：[数据表格](../参考/数据表格.md)、[树与列表](../参考/树与列表.md)。

## 常用命令

```bash
pnpm install --frozen-lockfile
pnpm type-check
pnpm test
pnpm pack --pack-destination tmp
```

- `type-check`：`vue-tsc --noEmit`，必须零错误。
- `test`：Vitest + happy-dom；当前基线 40 个 spec 文件（位于 `test/`，含 `navigation/`、`i18n/`）、359 个用例（2026-12-01）。
- `pack`：生成源码发布包；检查 `files` 清单与 tarball 内容。
- 目录约定：`src/` 组件源码；`test/` 测试与示例/演示源码；`script/` 辅助脚本；`tmp/` 临时产物（已 gitignore）。

## 硬约束摘要

完整约束见根 [AGENTS.md](../../AGENTS.md) 与 [AI L1](AI/L1-上下文与约束.md)，摘要如下：

- 未获维护者明确指令，不 commit / push / tag / release / npm publish。
- 不新增第三方依赖、不改 `pnpm-lock.yaml`、不改 CI 发布链路。
- 不新增全局 CSS；不使用运行时拼接的 Tailwind 类名。
- 新布局组件禁止 `ResizeObserver`、尺寸测量、`requestAnimationFrame` 轮询。
- 库内导入使用相对路径；组件样式使用 scoped CSS + 静态 BEM 映射。
- 单文件不超过 500 行（Markdown 同样适用）。
- 公共 API 变更视为契约变更：semver + 测试 + `doc/参考/` + 消费方同步。
- 仓库为公开仓库：文档、测试与提交不得包含凭据、token、cookie、内部路径。

## 改动检查清单

- [ ] 是否属于通用 UI 能力，符合 [愿景与边界](../项目定位/愿景与边界.md)？
- [ ] props / emits / slots 是否有类型与测试？
- [ ] 是否更新了所属分包 `index.ts` 与类型导出？
- [ ] 是否更新了 `doc/参考/` 与相关教程？
- [ ] `pnpm type-check`、`pnpm test`、`pnpm pack` 是否全部通过？
- [ ] 响应式/视觉改动是否在真实浏览器按 1440 / 768 / 375 验收？
- [ ] 是否清理了 `tmp/` 下的临时 demo、截图、tarball 与 dev server？
- [ ] 是否获得了提交/发布所需的明确指令？