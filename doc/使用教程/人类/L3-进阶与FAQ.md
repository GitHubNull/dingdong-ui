# L3 进阶与 FAQ（人类开发者）

> 主题定制、i18n、图标、Toast、表格/虚拟列表、性能与升级。最后核对：2026-11-29（`0.4.0`）。

## 1. 主题与 token

- `dingdong-ui/tailwind.preset.js` 提供 `primary/success/warning/danger` 四组 `50–900` 色阶，以及 `fontFamily.sans/mono` 与若干工具类（diff/color/drag 等）。
- 定制方式：在自己的 Tailwind 配置中继承 preset，再覆盖 `theme.extend.colors`；不要修改 `node_modules`。

```js
import uiPreset from 'dingdong-ui/tailwind.preset.js'

export default {
  presets: [uiPreset],
  theme: {
    extend: {
      colors: {
        primary: { 500: '#0ea5e9', 600: '#0284c7' }
      }
    }
  }
}
```

- 组件内部还有 scoped CSS；主题色覆盖对硬编码颜色的少数组件（如部分状态色）不一定生效，以实际渲染为准。

## 2. i18n 覆盖与扩展

```ts
import { createI18n } from 'vue-i18n'
import { messages } from 'dingdong-ui/i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages: {
    'zh-CN': {
      ...messages['zh-CN'],
      ui: {
        ...messages['zh-CN'].ui,
        empty: { default: '暂无数据' }
      }
    },
    'en-US': messages['en-US']
  }
})
```

- 也可只导入单词条文件：`dingdong-ui/i18n/zh-CN/ui.json`、`common.json`。
- 组件使用 `ui.*` / `common.*` 命名空间；覆盖时保留未覆盖的键，避免回退到英文。
- 未安装/未 provide vue-i18n 时，多数组件在 `setup` 阶段会直接报错。

## 3. 图标：DdIcon

```vue
<script setup lang="ts">
import { DdIcon, DD_ICON_NAMES } from 'dingdong-ui/components/icon/index.ts'
</script>

<template>
  <DdIcon name="dd-proxy" :size="20" />
  <DdIcon name="dd-proxy" variant="solid" :size="20" />
</template>
```

- 线性图标在 `src/assets/icons/dd-*.svg`，实心在 `solid/`；两套各 63 个，名称一一对应。
- `name` 只做精确查表，未知名称渲染为空，不抛错；可用 `DD_ICON_NAMES` 或 `isDdIconName()` 校验。
- `variant` 默认 `line`；实心缺失时该 variant 为空。
- `DdIcon` 是装饰性图标（`aria-hidden`）；需要无障碍名称时由外层按钮/标签提供 `aria-label`。
- 字符串图标 props（如 `GButton icon`、`GAvatar icon`、`GBreadcrumb icon`）走 `resolveFasIcon`：支持 `fas fa-xxx`、短名、`dd-*`；未知返回空。
- 图标常量与 `DdIcon` **不在根 barrel**，必须从 `components/icon/index.ts` 导入。

## 4. Toast 与 GMessage

`GToast` 未从 `components/feedback/index.ts` 导出，需要深路径：

```vue
<script setup lang="ts">
import GToast from 'dingdong-ui/components/feedback/GToast.vue'
import { useToast } from 'dingdong-ui/composables/useToast'

const toast = useToast()
const notify = () => toast.success('保存成功')
</script>

<template>
  <GToast />
  <button @click="notify">提示</button>
</template>
```

- `useToast` 返回 `{ toasts, show, success, error, warning, info, dismiss, clear }`；默认 `duration=4000`。
- `GToast` 消费模块级单例，页面上放一个即可。
- 只需轻量消息时也可以用 `GMessage`（命令式 `success/error/...`）。

## 5. 表格进阶

- `GTable` 的排序是**组件内部状态**：点击可排序表头在 `asc → desc → null` 循环，只通过 `sort-change` 通知父级；服务端排序需父级监听并自行重排数据。
- 列拖拽只 `emit('column-reorder')`，不会自行换序；父级需重排 `columns`。
- 列宽拖动即时改内部宽度并 `emit('column-resize')`，最小 60px。
- `rowSelection` 的内部选择与 `selectedRowKeys` 单向同步；`select-all` 按当前页全选/取消时触发。
- `pagination=true` 内嵌 GPagination 真实翻页；local 模式“稳定身份→排序→切片”，remote 需 `paginationMode="remote"` + `total` 与稳定唯一 `rowKey`。
- `striped`、`sticky`、`loading`、`showBorder`、`hoverable` 等 props 均已生效。
- 需要单元格自定义时用动态 slot `#cell-<key>`。

## 6. 虚拟列表与编辑器

- `GVirtualList` 必须给 `height`（数字=px 或 CSS 字符串），滚动容器就是根节点；`itemKey` 必填。
- 暴露 `scrollToIndex`、`scrollToBottom`、`measure`、`isFollowing`，适合日志/大列表跟随。
- `GCodeEditor` 已内建语法高亮（css/js/html/vue3/go/python/json/xml/http 报文）、右侧 Minimap、查找替换、多级右键菜单、二维码、行号复制与带图标/颜色/注释标记（悬停标记显示注释）、选中文本背景高亮（右键多色/取消）、导入导出、字体缩放与显示设置；`line-change` 在光标活动行（1 起）变化时触发；`autoResize` 需 `minHeight/maxHeight` 为像素值；`shortcuts` 可改撤销/重做/查找/替换/移动行/删除行/缩放快捷键；`searchAutoHide` 控制查找面板自动收起；完整 API 见 [表单参考](../../参考/表单.md#gcodeeditor)。
- `GColumnConfigEditor` 完全受控：`columns`、`visibleColumns`、`requiredColumns` 必填；`toggle` 传原始事件，由父级更新可见列。

## 7. 按需导入与性能

- 优先从分包导入：`components/basic/index.ts`、`components/display/index.ts` 等；避免根 barrel 把所有重型组件拉进初始依赖。
- 单文件深路径也可用（如 `components/basic/GButton.vue`），但升级时更容易受内部结构调整影响，优先分包入口。
- `optimizeDeps.exclude: ['dingdong-ui']` 与 `dedupe` 是正确性配置，不只是性能配置。

## 8. 版本升级策略

- 使用固定版本；升级前阅读仓库 Release/CHANGELOG 与 [参考](../../参考/README.md) 的差异。
- 公共 API 变化遵循 semver；breaking 变更需要同步主应用与插件。
- 新布局组件已随 `0.4.0` 发布，按 minor 升级即可使用。
- 主应用迁移完成前，共享组件修复可能需要双份同步，见 [与主项目的关系](../../项目定位/与主项目的关系.md)。

## 9. Tauri / WebKitGTK

- 当前真实浏览器验收以 Chromium 为准；WebKitGTK 渲染差异尚未系统验收。
- WebKitGTK 对部分现代 CSS（如 `backdrop-filter`）支持有限；弹窗/毛玻璃效果需在目标环境单独确认。
- 主应用接入后应补一轮 Linux WebKitGTK 验收并记录结果。

## 10. FAQ / 排障

| 问题 | 排查 |
| --- | --- |
| 组件样式缺失 | Tailwind content 是否包含本包 `src/components/ui/**/*.{vue,ts}`；是否引入 `styles.css` |
| 图标空白 | `optimizeDeps.exclude` 是否配置；图标名是否在 `DD_ICON_NAMES` |
| 多份 Vue / hooks 报错 | `resolve.dedupe: ['vue','vue-i18n']` |
| `Failed to resolve import .../layout` | 需要写 `.../layout/index.ts` |
| `Failed to load TypeScript` | 安装 `typescript` |
| 页面高度 0 | 祖先无高度；给 `html,body,#app` 或页面容器高度 |
| 375px 验收不准 | Chrome 窗口最小宽度约 500px，用 DevTools 设备模拟 |
| `GSelect` 值变成字符串 | 原生 select 行为；在 change 中 `Number(value)` |
| `GTabs` 点击不切换 | 未传 `v-model`；它是受控组件 |
| `GToast` 导入失败 | 未从 barrel 导出；深路径导入 `GToast.vue` |
| `GTable` 远程分页被二次切片 | 改用 `paginationMode="remote"` 并传 `total` |
| GSwitch 自定义颜色 | `checkedColor/uncheckedColor` 直接传 CSS 颜色值，内联生效 |