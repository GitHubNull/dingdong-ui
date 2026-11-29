# dingdong-ui

叮咚（Dingdong）公共 Vue 3 + Tailwind 组件库。主应用、`sqlmapWebUIDDClient` 插件与后续项目统一复用同一套组件与主题。

- 组件源：`basic/`（按钮、输入、下拉、开关等）、`form/`（表单、搜索、验证、列配置）、`display/`（表格、面板、卡片、空态、虚拟列表等）、`feedback/`（弹窗、Toast、加载、提示、环形右键菜单）、`navigation/`（标签页、分页、面包屑、抽屉）、`layout/`（分割器）、`icon/`（DdIcon 体系，含线性与实心 SVG）。
- 依赖：`vue`、`vue-i18n`、`@remixicon/vue`（peerDependencies）。
- 本包以**源码**形式发布，由消费方 Vite/`@vitejs/plugin-vue` 编译 `.vue`，因此使用方需要 Vue 3 + Vite 环境。

## 安装

```bash
pnpm add dingdong-ui vue vue-i18n @remixicon/vue
```

> 安装时请使用与仓库 tag 对应的固定版本。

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
import { GButton, GSearchInput } from 'dingdong-ui/components/basic'
import { GTable, GEmpty } from 'dingdong-ui/components/display'
import { GModal, GToast, GRadialMenu } from 'dingdong-ui/components/feedback'
</script>
```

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

建议按目录深路径导入；避免根 barrel 引入不需要的重型组件。消费方 Vite 建议：

```ts
resolve: {
  dedupe: ['vue', 'vue-i18n']
},
optimizeDeps: { exclude: ['dingdong-ui'] }
```

本包内部导入统一使用相对路径，消费方**不需要**为 `@` 配置别名。

## 词条（i18n）

组件使用 `ui.*` / `common.*` 词条。默认词条随包提供：

```ts
import { createI18n } from 'vue-i18n'
import { messages } from 'dingdong-ui/i18n'

const i18n = createI18n({ legacy: false, locale: 'zh-CN', fallbackLocale: 'en-US', messages })
```

消费方可在自己的词条中覆盖/扩展同名键；也可以只导入 `dingdong-ui/i18n/zh-CN/ui.json` 等单个文件。

## 图标

`DdIcon` 的 SVG 源随包提供（`src/assets/icons/dd-*.svg` 与 `solid/`）。图标注册表使用 Vite `import.meta.glob`；消费方需确保本包不被预打包（`optimizeDeps.exclude`）。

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
git tag v0.3.1
git push origin main --tags
```

前提：npm 包设置已绑定 GitHub Actions trusted publisher（`GitHubNull/dingdong-ui`，workflow `ci.yml`，允许 `npm publish`）。发布后消费方使用固定版本依赖；升级组件需在本仓库改代码、跑门禁、升版本。

## 目录

```
src/components/ui/        组件分包与 types
src/assets/icons/         DdIcon SVG（线性 + 实心）
src/assets/styles/        Tailwind 组件层样式
src/composables/          useVirtualRows
src/i18n/messages/        默认词条（zh-CN / en-US 的 ui、common）
tailwind.preset.js        主题与工具类预设
styles.css                Tailwind 入口
```

## 约束

- 本库只包含**通用** UI 组件与主题；业务组件、store、IPC 不应进入本库。
- 改动组件（尤其 props/事件/样式）视为公共 API 变更，需同步主应用与插件并升版本。
