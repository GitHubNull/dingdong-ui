# GPaginator

> 分页器：模板 token 自由编排页码链接、每页条数下拉、跳页与页码报告。源码 `src/components/ui/navigation/GPaginator.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/导航](../参考/导航.md)。

## 设计理念

- **模板字符串即布局**：`template` 由空格分隔的 token 序列组成（FirstPageLink/PrevPageLink/PageLinks/NextPageLink/LastPageLink/RowsPerPageDropdown/JumpToPageDropdown/JumpToPageInput/CurrentPageReport），未知 token 丢弃；支持按断点对象配置不同模板。
- **默认口径对齐 PrimeVue v5**：默认模板 = `FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown`——**不含页码报告**；报告需在 template 中显式声明 `CurrentPageReport`（2026-12-01 体验对齐轮修正，此前默认多出报告）。
- **受控翻页**：`first`/`rows` v-model 双受控，翻页 emit `page`（含 first/rows/page/pageCount）；越界 first 自动钳制。
- **i18n 报告**：`currentPageReportTemplate` 支持 `{first}/{last}/{totalRecords}/{currentPage}/{totalPages}/{rows}` 占位符，默认文案走 i18n（zh-CN/en-US）。

## 官方节与演示（showcase 路由 `#/paginator`）

官方 v5 共 4 节，全部 1:1 对应独立演示文件（`showcase/src/demos/paginator/`）：

| 官方节 | 演示 | 文件 | 要点 |
| --- | --- | --- | --- |
| Basic | 默认模板 | `PaginatorBasic.vue` | 官方 v5 默认 token 序列（无报告） |
| Template | 自定义模板 | `PaginatorTemplate.vue` | 自定义 token 序列 + 事件回显 |
| Current Page Report | 页码报告 | `PaginatorReport.vue` | `CurrentPageReport` token + 自定义文案 |
| Images | 画廊示例 | `PaginatorImages.vue` | 分页驱动本地画廊切换 |

## API 速览（详表见参考页）

- Props：`totalRecords`、`rows`、`first`、`pageLinkSize`、`rowsPerPageOptions`、`template`、`currentPageReportTemplate`、`alwaysShow`、`ariaLabel`。
- 事件：`update:first`、`update:rows`、`page`。
- 根节点为 `<nav>`；首页/末页与 prev/next 按边界禁用；当前页 `aria-current="page"`。

## 无障碍

- `<nav>` + ariaLabel；页码按钮 aria-current；禁用按钮原生 disabled。

## 与 PrimeVue 的差异（既定）

- 已修复：默认模板改为官方六段序列（无报告）；DataTable/TreeTable/DataView 因继承同一默认值自动生效。
- 官方示例图为本地渐变画廊替代。
- 不做：pt 透传、Aura token。
