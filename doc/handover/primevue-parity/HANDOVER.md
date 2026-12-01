# PrimeVue v5 组件复刻任务交接

- 更新时间：2026-12-01
- 交接范围：参考 PrimeVue v5 为 `dingdong-ui` 复刻 12 个组件，以 `G` 前缀并列新增
- 当前状态：进行中 / 待验收（浏览器验收尚未完成，结果见待补的 RESULT-2026-12-01.md）
- 当前版本：`package.json` 为 `0.4.0`
- 目标读者：接手实现、测试、文档与验收的 AI 编程代理

## 1. 结论先行

参考 <https://primevue.dev/components/> 复刻 12 个组件：SpeedDial、PickList、DataTable、DataView、OrderList、OrganizationChart、Paginator、Timeline、Tree、TreeTable、VirtualScroller、InputTags。

| 组件 | 分包 | 复用/依赖 |
| --- | --- | --- |
| `GPaginator` | navigation | GSelect、GInput、GButton/remix 图标；与 GPagination 并存 |
| `GVirtualScroller` | display | virtualRange 纯模块 |
| `GTimeline` | display | timelineUtils（layout×align 映射） |
| `GOrderList` | display | useListSelection、listUtils、ListMoveControls |
| `GDataTable`（含 `GColumn`/`GColumnGroup`/`GRow` 配套） | display | 列注册表、GPaginator、GVirtualScroller、GCheckbox |
| `GTree` | display | treeUtils、useTreeState |
| `GTreeTable` | display | GColumn 注册表、useTreeState、GPaginator |
| `GPickList` | display | useListSelection、listUtils、ListMoveControls |
| `GOrganizationChart` | display | treeUtils、递归节点组件 |
| `GDataView` | display | GPaginator、静态 grid 类映射 |
| `GSpeedDial` | feedback | GRadialMenu 的 Teleport/受控 visible/焦点还原模式、GButton |
| `GInputTags` | form | GTooltip 的 fixed 定位写法（GSelect 是原生 select，不可参照） |

## 2. 背景

本库已有 Ant 风格的 `GTable`、`GPagination`、`GVirtualList` 等组件。本次以 `G` 前缀**并列新增** PrimeVue v5 风格组件，不改动既有组件 API。12 个组件的 PrimeVue v5 权威 API 已抓取为本地 markdown，实施时逐节核对，不凭记忆发明 props。

## 3. 范围决策（用户已确认）

1. **DataTable / TreeTable 全量对齐 PrimeVue v5**：列宽拖拽、列重排、行重排、行分组（subheader/rowspan/expandable）、单元格与行编辑、高级筛选菜单、CSV 导出、状态持久化、上下文菜单、虚拟滚动集成、冻结列/冻结行、列显隐、键盘与 ARIA。
2. **并列新增**：GDataTable、GPaginator、GVirtualScroller 等全新组件；GTable / GPagination / GVirtualList 保持 API 不变。
3. **InputTags 含 typeahead**：suggestions、分组、键盘下拉导航、空态、`@complete`。
4. **Tree 按 v5 全量**：含节点拖拽 DnD、draggableScope/droppableScope、validateDrop、`@node-drop`。
5. **PickList / OrderList 按 v5**：v5 无拖拽，仅选择 + 按钮移动。
6. 所有 `v-model` 属性支持**受控/非受控双模式**：内部镜像 state + watch 同步 props；用户交互只 emit，不在 watch 回环里重复 emit。

## 4. 共享基座

- **列注册协议**：`display/columnRegistry.ts` + `GColumn.vue` + `GColumnGroup.vue` + `ColumnSlot.ts`。GColumn 在 setup 同步 inject + register，不渲染自有 DOM；GColumn 用 `useAttrs()` 读取列属性（未传的可选 boolean 保持 undefined 三态，避免类型宏布尔强转）；模板顺序保证列注册先于表头/表体首帧渲染（实施时移除了原计划的首帧 `ready` 门控）；列重排走注册表 `order` 字段。
- **数据流水线（纯函数，全部单测）**：`listUtils.ts`、`dataTableSort.ts`、`dataTableFilter.ts`、`dataTableExport.ts`、`dataTableRows.ts`。链路：filter → sort → paginate → group → flatRows → exportCSV；表头/表体/分组/虚拟滚动统一消费 flatRows。
- **GPaginator 契约**：`navigation/paginatorUtils.ts`；模板 token（FirstPageLink/PrevPageLink/PageLinks/NextPageLink/LastPageLink/RowsPerPageDropdown/JumpToPageDropdown/JumpToPageInput/CurrentPageReport）；DataTable/TreeTable/DataView 统一只经 GPaginator 的 update 事件改 first/rows。
- **树工具**：`treeUtils.ts` + `composables/useTreeState.ts`，GTree / GTreeTable / GOrganizationChart 共用（展平、级联勾选、partial、过滤、DnD 防环）。
- **列表选择与键盘**：`composables/useListSelection.ts`、`useTableRowSelection.ts`（metaKeySelection 语义、Shift 区间、三模式选择）。
- **虚拟区间**：`virtualRange.ts` 纯模块；数字 itemSize 走 O(1)，数组走前缀和 + 二分；delay 用 setTimeout 去抖，无 rAF。
- **Overlay 写法**：Teleport + fixed 锚点 + document 监听（open 挂、close 摘）+ 焦点还原，用于 SpeedDial、InputTags typeahead、DataTable filter menu；允许测量但**不用 ResizeObserver/rAF**。

## 5. 波次划分

每波收口统一执行 `pnpm type-check && pnpm test && pnpm pack --pack-destination tmp`；barrel 只在本波组件落地时更新。

| 波次 | 内容 | 验收要点 |
| --- | --- | --- |
| W0 基座 | 公开类型（types/dataTable、tree、dataViews 等）、列注册协议、全部纯函数模块、composables、i18n 键（zh/en 同键）、纯函数 spec、新增 `test/navigation/`、`test/i18n/` 目录 | type-check 零错；纯函数 spec 全绿；既有 13 spec/111 用例不变 |
| W1 独立四件 | GPaginator、GVirtualScroller、GTimeline、GOrderList（+ListMoveControls）及 spec、示例、文档 | 模板 token/跳页/报告；三向虚拟区间/delay/lazy-load；Timeline layout×align；OrderList 移动事件+过滤+键盘 |
| W2 列基座 + DataTable 核心 + GTree 全量 | GDataTable（拆 Head/Body/Row/Footer）、useDataTableState/Selection、GTree+GTreeNode | 列注册/排序/分页/选择/展开/行过滤/冻结列 sticky/loading；GTree 三模式选择、过滤、lazy、DnD 单树与双树 |
| W3 DataTable 进阶 | DataTableFilterMenu、useDataTableEditing/Reorder/Resize/StateStore | 列宽 fit/expand、列/行重排、三种行分组、cell/row 编辑、菜单筛选全流程、CSV 导出、状态持久化、右键菜单、虚拟滚动、冻结行 |
| W4 TreeTable + PickList + OrgChart | GTreeTable（Head/Row）、GPickList（PickListPane）、GOrganizationChart（OrgChartNode） | 展开+三模式+排序+过滤+分页+冻结列+懒加载+骨架；PickList 8 类 move + 响应式堆叠；OrgChart 折叠/级联/gap |
| W5 DataView + SpeedDial + InputTags | GDataView、GSpeedDial、GInputTags（TagsOverlay） | DataView 布局切换/分页位置；SpeedDial 8 方向×4 类型/mask/焦点还原；InputTags 分隔符/粘贴/上限/typeahead/分组/空态 |
| W6 收口 | 示例联调、doc/参考 三列格式补全、索引与教程文档全量更新、AGENTS 基线、handover、门禁与浏览器验收 | 三关全绿；1440/768/375 真实浏览器逐项验收；控制台零错误 |

## 6. 每组件要点

- `GPaginator`：totalRecords/rows/first/pageLinkSize/rowsPerPageOptions/template（字符串或断点对象）/currentPageReportTemplate/alwaysShow；emits `update:first`/`update:rows`/`page`；rows 变更重置 first=0。
- `GVirtualScroller`：vertical/horizontal/both、itemSize 数字或数组、numToleratedItems、delay、step、appendOnly、lazy-load、showLoader、item/loader 插槽。
- `GTimeline`：layout（默认 horizontal）× align 组合、dataKey、三个插槽 slotProps。
- `GOrderList`：v-model + selection、移动四事件、过滤、scrollHeight、striped、键盘。
- `GDataTable`：列注册/动态列/列显隐；排序（单/多/预排序/removable/nullSortOrder）；分页 + lazy；选择三形态 + 键盘；行展开；行过滤 + globalFilter；scrollable + 冻结列/冻结行；size/stripedRows/showGridlines；loading；筛选菜单；编辑；列宽/列/行重排；行分组；CSV 导出；状态持久化；上下文菜单；虚拟滚动（固定行高）。
- `GTree`：expandedKeys/selectionKeys（v-model）三模式 + partialChecked、filter 两模式、lazy + loadingMode、highlightOnSelect、scrollHeight、DnD（scope/validateDrop/node-drop）、键盘、ARIA tree。
- `GTreeTable`：复用 GColumn 注册表；expander/缩进、三模式选择、排序/过滤全套、可见行分页、lazy、loadingMode(mask|skeleton)、冻结列、size。
- `GPickList`：双栏 v-model([source,target]) + selection、8 类 move 事件、双 filter、responsive/breakpoint、scrollHeight、striped、三插槽、controls 开关、ARIA listbox。
- `GOrganizationChart`：单根或数组、selectionMode 三模式、collapsible + collapsedKeys(v-model)、gap（CSS 变量）、7 项 slotProps、ARIA tree。
- `GDataView`：layout(list|grid)、rows/first/totalRecords、paginator 位置与模板、sortField/sortOrder/lazy、四个插槽。
- `GSpeedDial`：model（label/icon/command/disabled/separator/url/target）、visible(v-model)、8 方向×4 类型、radius、mask、外点关闭、Esc/Enter/Space/Tab、焦点还原、tooltipOptions、ARIA menu。
- `GInputTags`：modelValue、typeahead + suggestions + 分组 + delay、delimiter/allowDuplicate/addOnBlur/addOnPaste/addOnTab/max/minLength、invalid/disabled/size、#chip 插槽、add/remove/complete 事件、隐藏 name 输入。

## 7. 测试矩阵摘要

范式：文件头 `// @vitest-environment happy-dom` + `vi.mock('vue', createRequire)`；i18n 用 `global.plugins:[i18n]`；Teleport 用 `stubs.teleport`（需 document 监听的用 `attachTo: document.body` + afterEach 清理）；happy-dom 无布局，几何结论交浏览器。

- 纯函数：listUtils、treeUtils、virtualRange、dataTableSort、dataTableFilter、dataTableExport、paginatorUtils、speedDialUtils、inputTagsUtils、uiKeyParity（zh/en 键集一致）。
- 组件：GPaginator（模板/跳页/报告/aria-current）、GVirtualScroller（区间/数组 itemSize/delay/lazy-load）、GTimeline（layout/align 矩阵/插槽）、GOrderList（移动事件/多选/过滤/键盘）、GColumn+GDataTable（注册/排序/分页/选择/展开/过滤/冻结/分组/编辑/重排/导出/状态/虚拟滚动）、GDataView、GTree（含 DnD）、GTreeTable、GOrganizationChart、GPickList、GSpeedDial、GInputTags（含 typeahead fake timers）。
- 每个 v-model 组件 spec 覆盖“不传 v-model 仍可交互”与“v-model 双向”。
- 预计新增 26 个 spec、300+ 用例；最终以实测为准并更新 AGENTS 基线。

## 8. 文档清单

- 新建：`doc/参考/数据表格.md`（GDataTable/GColumn/GColumnGroup/GTreeTable）、`doc/参考/树与列表.md`（GTree/GOrganizationChart/GPickList/GOrderList/GVirtualScroller/GTimeline/GDataView）。
- 更新：`doc/参考/导航.md`（+GPaginator，说明与 GPagination 差异）、`doc/参考/反馈.md`（+GSpeedDial）、`doc/参考/表单.md`（+GInputTags）、`doc/参考/README.md`、`doc/README.md`、根 `README.md`、`src/components/ui/README.md`、`doc/使用教程/README.md` 及使用教程/开发维护相关页、`AGENTS.md` 基线。
- 本目录：`HANDOVER.md` + `RESULT-2026-12-01.md`（待补）+ `doc/handover/README.md` 索引行。

## 9. 明确不做

- PrimeVue 主题体系：`pt`/`ptOptions`/`unstyled`/`dt`/design tokens/`p-*` 类名/全局 config；样式一律本库 Tailwind + scoped CSS + BEM `g-*`。
- PrimeIcons：一律用 `@remixicon/vue`。
- DataTable `breakpoint` 响应式堆叠：v5 文档仅存 prop、无行为示例，不伪造行为，参考页标注未实现。
- 不实现不了的组合（虚拟滚动 × 展开/分组/编辑）与 PrimeVue 限制对齐，实现不了就文档标注，绝不虚假声明。
- 不 commit / push / 打 tag / 发布 npm / 升版本；不改发布凭据/CI；不新增依赖；不改 `pnpm-lock.yaml`；不动既有 GTable/GPagination/GVirtualList 源码。

## 10. 硬约束（引自 AGENTS.md）

- 未获得用户明确指令：不 commit、不 push、不打 tag、不发布 npm、不升版本；禁止推送 `v*` tag。
- 禁止新增第三方依赖，不修改 `pnpm-lock.yaml`。
- 禁止新增全局 CSS；样式优先 scoped CSS；BEM 类名 `g-<name>__part--modifier`。
- 禁止运行时拼接 Tailwind 类名（如 `gap-${x}`、`grid-cols-${n}`）；用静态映射表。
- 布局组件禁止使用 `ResizeObserver`、元素尺寸测量或 `requestAnimationFrame` 轮询（display 组件 overlay 允许打开时测量，但同样禁用 ResizeObserver/rAF）。
- 库内部使用相对导入；组件根节点保留 class/style 透传；单文件 ≤500 行（预算 ≤430，超限拆私有子件/composable/样式外置）。
- 禁止删除或绕过现有测试；失败先定位原因。
- 临时 demo、截图、tarball、日志、dev server 配置只能放 `tmp/`，禁止提交。
- 事件名统一 kebab（`row-select`、`update:first`、`node-drop` 等），不双写 camelCase 别名。
- 文档不得写入凭据、token、cookie、本地绝对路径或主项目内部细节。

## 11. 验收与回报

- 门禁：`pnpm type-check` 零错误；`pnpm test` 全绿（含既有 111 用例）；`pnpm pack --pack-destination tmp` 成功且新组件/类型/样式进包；`pnpm-lock.yaml` 无变化。
- 浏览器：Chrome DevTools MCP 隔离实例 + `tmp/` 临时 Vite 应用挂 `test/examples/` 示例；1440/768/375 emulate viewport；控制台零错误；中英文切换抽查无缺键。
- 回报按 AGENTS.md 格式：改动文件、最终 API 与差异、三关门禁、浏览器宽度/场景/结论、已实现/未实现/可选未做、是否提交发布（默认均为“否”）。
- 结果写入同目录 `RESULT-2026-12-01.md`，并更新 `doc/handover/README.md` 索引状态。
