# GDataView

> 数据视图：grid/list 布局切换、分页、排序与受控数据管道。源码 `src/components/ui/display/GDataView.vue`。导入：`dingdong-ui`。最后核对：2026-12-02。

完整 API 表见 [参考/树与列表](../参考/树与列表.md)。

## 设计理念

- **布局是视图状态，不是组件变体**：`layout`（'list' | 'grid'）切换的是容器与项排布，项内容由插槽决定，避免两套组件。
- **分页/排序复用统一管道**：`paginator/rows/first/totalRecords` 与 DataTable 同源的 GPaginator；`sortField/sortOrder` + `lazy` 支持服务端排序分页。
- **排序与分页协同**：排序在全量数据上进行后再分页（lazy 时由服务端保证）。

## 官方节与演示（showcase 路由 `#/dataview`）

官方 v5 共 5 节，全部 1:1 对应独立演示文件（`showcase/src/demos/dataview/`）：

| 官方节 | 演示 | 文件 | 要点 |
| --- | --- | --- | --- |
| Basic | 基础列表 | `DataViewBasic.vue` | list 插槽产品行：渐变缩略块、库存徽标、评分、价格、缺货禁用购买 |
| Pagination | 分页 | `DataViewPagination.vue` | 分页器 + 每页条数切换 |
| Sorting | 排序 | `DataViewSorting.vue` | 排序下拉（价格/名称）驱动全量重排 |
| Layout | 布局切换 | `DataViewLayout.vue` | grid / list 两种插槽切换 + 排序下拉 |
| Loading | 加载态 | `DataViewLoading.vue` | 加载遮罩与数据切换（官方亦为模板组合） |

## API 速览（详表见参考页）

- Props：`value`、`layout`、`rows/first/totalRecords/paginator/paginatorPosition/alwaysShowPaginator/paginatorTemplate/pageLinkSize/rowsPerPageOptions/currentPageReportTemplate`、`sortField/sortOrder`、`lazy`。
- 事件：`update:first`、`update:rows`、`page`、`update:sortField/sortOrder`、`sort`。

## 无障碍

- 容器与分页器沿用 GPaginator 的 `<nav>`/`aria-current` 语义；布局切换按钮请使用 button 并提供 aria-pressed（示例中演示）。

## 与 PrimeVue 的差异（既定）

- `paginatorTemplate` 默认与官方 v5 对齐（无页码报告）。
- 官方 CDN 商品图以本地渐变缩略块等价替代。
- 不做：pt 透传、Aura token。
