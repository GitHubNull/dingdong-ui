# AGENTS.md

本文件是 AI 编程代理进入本仓库的唯一入口。

## 项目是什么

`dingdong-ui` 是叮咚生态共享的 Vue 3 + TypeScript + Tailwind CSS **源码发布**组件库，npm 包名 `dingdong-ui`，MIT 许可。

- 主项目（消费方）：[GitHubNull/dingdong](https://github.com/GitHubNull/dingdong)（Tauri v2 + Rust 的安全测试桌面工具，私有）。
- 依赖方向单向：主项目及其插件依赖本库；本库**不得**依赖主项目代码、路径别名、store 或 IPC。
- 本库是独立仓库、独立版本、独立发布；与主项目关系见 [doc/项目定位/与主项目的关系.md](doc/项目定位/与主项目的关系.md)。
- 文档以中文为主；命令、代码、API 标识符保留英文。

## 目录约定

- `src/`：组件库源码（组件、类型、样式、i18n）；唯一随 npm 发布的内容。
- `test/`：测试源码，按分包语义化目录存放（`basic/`、`display/`、`feedback/`、`form/`、`icon/`、`layout/`、`navigation/`、`i18n/`）；组件示例、用法讲解、功能演示源码放 `test/examples/<域>/`。
- `script/`：测试、编译、打包等辅助脚本。
- `showcase/`：组件展示站（Vite 应用，展示/测试/教程三用）；不进 npm 产物；示例经注册表驱动。
- `tmp/`：临时文件、临时截图、临时 demo、日志；已被 `.gitignore` 忽略，禁止提交。

## 必读顺序

1. [doc/README.md](doc/README.md)：文档地图、事实优先级、单一事实源。
2. [doc/开发维护/AI/L1-上下文与约束.md](doc/开发维护/AI/L1-上下文与约束.md)：边界、约束、回报格式。
3. 任务对应级别：[AI/L2 任务手册](doc/开发维护/AI/L2-任务手册.md) 或 [AI/L3 深度参考.md](doc/开发维护/AI/L3-深度参考.md)。
4. 组件 API：[doc/参考/README.md](doc/参考/README.md) 及对应分包页面；不要凭记忆发明 props。
5. 进行中任务：相关 [doc/handover/](doc/handover/README.md) 的 `HANDOVER.md`（规格）与同目录结果文档。

接入方（消费本库的应用）请改读 [doc/使用教程/AI/L1-接入速查.md](doc/使用教程/AI/L1-接入速查.md)。

## 硬约束

- 未获得用户明确指令：不 commit、不 push、不打 tag、不发布 npm、不升版本。
- 禁止推送 `v*` tag（会自动触发 npm 发布）；禁止移动/删除已有 tag 或 npm 版本。
- 禁止修改发布凭据、GitHub Secret、npm Trusted Publisher、CI 发布链路。
- 禁止新增第三方依赖，不修改 `pnpm-lock.yaml`（除非用户明确要求）。
- 禁止新增全局 CSS；样式优先 scoped CSS；BEM 类名 `g-<name>__part--modifier`。
- 主题：禁止写死主题色 hex（调色板色用 Tailwind 类或 `rgb(var(--c-<palette>, r g b))` 浅色 fallback，报文语法色用 `--g-http-tok-*`）；禁止 `@media (prefers-color-scheme: dark)` 局部暗块（换肤由宿主 `--c-*` 变量接管）。组件测试放 `test/` 对应分包目录，迁移的旧实现 spec 需等价迁入而非删除。
- 禁止运行时拼接 Tailwind 类名（如 `gap-${x}`、`grid-cols-${n}`）；用静态映射表。
- 布局组件禁止使用 `ResizeObserver`、元素尺寸测量或 `requestAnimationFrame` 轮询。
- 库内部使用相对导入；组件根节点保留 class/style 透传；单文件 ≤500 行。
- 禁止删除或绕过现有测试；失败先定位原因。
- 临时 demo、截图、tarball、日志、dev server 配置只能放在 `tmp/`（已 gitignore），禁止提交。
- 文档不得写入凭据、token、cookie、本地绝对路径或主项目内部细节。

## 命令与基线

```bash
pnpm install --frozen-lockfile
pnpm type-check
pnpm test
pnpm pack --pack-destination tmp
```

基线（2026-12-20，`0.9.1` 依赖 `dingdong-icons ^0.5.0` 并完成组件/测试/展示站 RemixIcon → `dd-*` 单色兼容组件全量迁移）：`type-check` 零错误；111 个 spec 文件（位于 `test/`）、912 个用例全绿；pack 成功且产物零 showcase/doc/test 泄漏；`pnpm-lock.yaml` 因 `dingdong-icons` 升级至 `0.5.0` 更新；`showcase`（Vite，12 个复刻组件页 + 「紧凑度」专题 + GHttpMessageViewer 共 254 节演示）构建通过（仅无等价 `dd-*` 的示例图标保留 RemixIcon，见 `dingdong-icons/docs/icon-gap-list.md`）。happy-dom 不计算真实布局，响应式结论必须用真实浏览器验收（Chrome DevTools MCP 隔离实例；375px 用 viewport emulate）。

## 完成定义

代码、类型、分包导出、测试、README、`doc/参考/` 页面、交接结果齐全；自动门禁与真实浏览器验收通过；未把可选/未实现项说成已完成。

## 回报格式

1. 改动文件列表。
2. 每个组件的最终 API 与规格差异。
3. 三条门禁结果（type-check / test / pack）。
4. 浏览器验收宽度、场景、结论。
5. 已实现 / 未实现 / 可选未做。
6. 是否提交、是否发布（默认均为“否”）。

## 关键链接

- [README.md](README.md)
- [LICENSE](LICENSE) / [DISCLAIMER.md](DISCLAIMER.md)
- [doc/README.md](doc/README.md)
- [doc/参考/](doc/参考/README.md)
- [doc/项目定位/愿景与边界.md](doc/项目定位/愿景与边界.md)
- [doc/handover/README.md](doc/handover/README.md)