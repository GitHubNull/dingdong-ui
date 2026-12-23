# HANDOVER：GDataTable 列/行拖拽换序（最终口径 SPEC）

- 日期：2026-12-23
- 状态：已完成（门禁+浏览器验收通过，随 0.10.7 发布）
- 来源：EditHere 批注 + `/in-your-own-words` 多轮确认（列拖拽光标/动效、行拖拽图标、Excel 式选中整行/整列拖拽、显式互斥配置）
- 适用组件：`GDataTable`（`GTable` 仅保留既有列头拖拽增强，不含本 SPEC 的选中拖拽/右键选择）

## 0. 总原则

- 所有新能力均为**显式配置、默认关闭**，不配置则保持既有行为。
- 选中态 / 手柄之外，普通左键交互（拖选多行多单元格、点击、编辑、行内控件）不被抢占。
- 落点判定与指示反馈统一沿用「before/after 半区 + 插入指示箭头 + 原生拖拽幽灵」口径（对齐 PrimeVue）。
- 互斥一律由**显式配置**表达；冲突时**先配置先生效，后续互斥配置直接忽略**（开发态 `console.warn` 提示）。

## 1. 列拖拽（基础，已实现保留）

- `reorderableColumns` 开启后可拖表头悬停 `cursor: move`（四向移动光标），无需在表头加图标。
- 拖动按目标列表头左/右半区判定 `before`/`after`：表头左/右边界显示上下指示箭头（`DdArrowDown` 上 / `DdArrowUp` 下，单色 `--dd-icon-accent: currentColor`），松手插到之前/之后；相邻原地投放不换序不发事件；冻结列与拖动列自身不作落点；表头内交互控件（复选框/筛选菜单/列宽手柄/input/button 等）起拖不触发。
- `column-reorder` 事件 `{ originalEvent, dragIndex, dropIndex, column }`，`dropIndex` 为移动后的新索引（本条对列头拖拽既有语义保持）。
- 原生 HTML5 拖拽不强制 `effectAllowed`，由浏览器呈现默认拖拽幽灵/系统拖拽光标（Windows 为 PrimeVue 同款带 `+` 拖拽光标）。
- `GTable`（旧表）列拖拽已在上轮同步 cursor/指示箭头/before-after，本轮不改。

## 2. 行拖拽手柄图标（handle 模式）

- 保留 `GColumn row-reorder` 手柄列与既有拖拽逻辑/事件语义不变（不改 before/after）。
- 默认图标：由四向箭头（`DdDrag`）改为 PrimeVue Bars 风格**三条横线**内联 SVG（16px、`currentColor`、`aria-hidden`）。
- 可定制：
  - 既有 `rowReorderIcon`（字符串，图标 CSS 类名）保留；
  - 新增列插槽 `#rowreordericon`（参考 PrimeVue `column.children.rowreordericon`），可渲染任意自定义图标组件；作用域 `{ data, field, index, rowIndex }`；
  - 优先级：`#rowreordericon` 插槽 > `rowReorderIcon` 类名 > 默认三横线。
- 手柄 cursor 统一为 `move`（替换原 `grab/grabbing`）。
- 文档同步：`rowReorderIcon` 描述去掉旧的「缺省 RiDraggable」。

## 3. 行拖拽显式模式配置（互斥，先配置先生效）

- 两种模式来源：
  - **handle 模式**：声明 `<GColumn row-reorder />` 手柄列；
  - **selection 模式**：`GDataTable` 新增 prop `rowReorderSelection?: boolean`（默认 `false`）。
- 解析与锁定（`useDataTableReorder` 内部 `rowDragMode: Ref<'handle' | 'selection' | null>`）：
  - 首次判定时若只有一种配置生效 → 锁定该模式；
  - 初始同时配置（首帧后仍同时存在）→ **handle 列优先**，忽略 `rowReorderSelection` 并 `console.warn`；
  - 运行期动态配置：先启用者锁定，后出现的互斥配置直接忽略（warn）；
  - 锁定模式的配置被移除后，若另一配置存在则切换过去。
- 锁定为 selection 模式下，即使表内仍有 `row-reorder` 列，也不渲染可拖手柄（能力被忽略，避免误导）。
- 锁定为 handle 模式下，选中整行不会触发整行拖拽（仅手柄可拖）。

## 4. 选中整行拖拽（selection 模式，Excel 风格）

- 触发条件：`rowDragMode === 'selection'` 且行处于选中态。
  - 选中整行依赖现有行选择机制（`selectionMode` 行点击 / checkbox/radio 选择列 / 受控 `selection`）；**不依赖固定序号列**（序号列只是更直观的消费方呈现，点序号选中整行同样生效）。
- 行为：
  - 选中行任意单元格按住左键拖动 → 拖动**全部选中行整块**（按当前页数据顺序保持块内相对顺序）；
  - 指针位于目标行上半区/下半区 → 整块插到该行之前/之后；
  - 目标在选中块内、原地/相邻同槽 → 无操作、不发事件；
  - 多选整块移动（无需相邻）；
  - 仅当前页数据行参与（冻结行、分组行、展开行不参与拖拽与落点）；行内交互控件/编辑态控件起拖不触发；
  - 选中行在 selection 模式下悬停 `cursor: move`；拖拽中显示行插入指示箭头（根节点绝对定位覆盖层：目标行上/下边界水平线位置，左 `DdArrowRight` 与右 `DdArrowLeft` 指向边界；单色、`pointer-events: none`）；原生行快照幽灵；离开/自身/拖拽结束隐藏。
- 事件 `row-reorder`（selection 模式 payload，扩展字段；保留 `dragIndex/dropIndex`）：
  ```ts
  {
    originalEvent,
    dragIndex,        // 起拖行的 dataIndex（当前页 pagedRows 坐标）
    dropIndex,        // 起拖行移动后的新索引（最终数组坐标）
    mode: 'selection',
    rowIndexes,       // 参与移动的选中行 dataIndex 升序数组
    insertIndex       // 整块插入位置（以「移除选中行后的数组」为坐标，消费方据此 splice）
  }
  ```
  - 消费方还原：`block = rowIndexes.map(i => data[i]); rest = data.filter((_, i) => !rowIndexes.includes(i)); rest.splice(insertIndex, 0, ...block)`。
  - handle 模式沿用旧 payload `{ originalEvent, dragIndex, dropIndex }`（值语义不变：dropIndex 为目标行 dataIndex，组件仅发事件）。

## 5. 整列选中与右键选择（GDataTable 新增）

- 新增 props：
  - `columnSelectable?: boolean`（默认 `false`）：开启整列选中能力（整列高亮 + 选列交互 + 选中列拖拽换序）。
  - `columnSelection?: string[]`（可选受控，`v-model:column-selection`）：选中的列 key 数组（key = `columnKey ?? string field ?? col-<uid>`）；不传则内部维护。emit `update:columnSelection` 与 `column-selection-change`。
  - `columnSelectOnContextMenu?: boolean`（默认 `false`）：右键**直接选中**当前列（单选替换；Ctrl/Meta+右键对该列做加选/取消多选）。
- 新增 emits：
  - `column-contextmenu`：`{ originalEvent, column: ColumnProps, columnKey }`。右键表头或表体单元格时触发（`columnSelectable` 且该列可选）；消费方可据此弹自定义菜单并调用 `selectColumn` / 修改 `columnSelection` 实现「右键菜单选择当前整列/多列」（合成事件同步派发，可在监听内 `originalEvent.preventDefault()` 阻止原生菜单）。
  - 暴露方法：`selectColumn(key, { additive?: boolean } = {})`、`clearColumnSelection()`。
- 可选列：可见表体列中排除特殊列（`selectionMode`/`expander`/`rowReorder`/`rowEditor`）。
- **选择触发规则（与列排序互斥）**：
  - 列未配置排序（`sortable` 非真）：左键单击列头 → 直接选中整列（单选替换，`columnSelectable` 开启时）；同时列头仍可直接按住拖拽换列序（单击=选列，拖动=换序，按拖动阈值区分，共存）。
  - 列配置了排序（`sortable`）：左键单击列头仍为排序，不触发选列；整列选中只能走右键路径（`column-contextmenu` 自定义菜单，或 `columnSelectOnContextMenu` 右键直接选中）。开启 `columnSelectable` 但列排序占左键且未配右键选择时，该列没有鼠标选列入口（不支持左键选列）。
  - 左键点击表体普通单元格 → 清除整列选中（避免高亮残留）。
- 高亮：选中列的表头 `th` 与表体 `td` 加 `--column-selected`（`bg-blue-50`，表头额外 `text-blue-600`）；选中列 key 跟随列重排（按 key 识别）。
- 列头/单元格样式：`g-datatable--column-drag` 根类下选中列单元格 `cursor: move`。

## 6. 选中整列拖拽换序（Excel 风格）

- 前置：`columnSelectable` + `reorderableColumns` + 至少一列处于选中态。
- 触发：在**选中列的任意表体单元格**按住左键拖动（不是表头；表头拖拽仍走既有 `reorderableColumns` 列头拖拽）→ 拖动**全部选中列整块**（按当前可见列顺序保持相对顺序）。
- 落点：指针位于目标列（表体单元格所属列）左/右半区 → 整块插到该列之前/之后；目标在块内、同槽原地 → 无操作不发事件。
- 反馈：复用表头内的上下指示箭头（设置 `columnDropUid`/`columnDropPosition`，箭头显示在目标列列头左右边界）+ 原生拖拽幽灵。
- 变更：注册表新增 `reorderMany(fromUids, toUid, position)` 整块重排（保持块内顺序），`registry.reorder(fromUid, toUid, position)` 保持兼容。
- 事件 `column-reorder`（selection 模式扩展字段）：
  ```ts
  {
    originalEvent,
    dragIndex,        // 起拖列在可见列表中的原索引
    dropIndex,        // 起拖列移动后有新索引
    column,           // 起拖列 ColumnProps
    mode: 'selection',
    columnIndexes,    // 参与移动的选中列索引数组（可见列表顺序，升序）
    insertIndex       // 整块插入位置（移除选中列后的可见列数组坐标）
  }
  ```
- 列头拖拽（既有）payload 不变：`{ originalEvent, dragIndex, dropIndex, column }`。

## 7. 行列拖拽优先级（同时存在时）

- 起拖单元格所在列处于「整列选中」且列块拖拽可用 → 按列块拖拽；
- 否则若 `rowDragMode === 'selection'` 且起拖行处于选中态 → 按行块拖拽；
- 否则不启动拖拽（`dragstart.preventDefault()`）。

## 8. 非目标 / 边界

- 不新增固定序号列；不改 `GTable` 行能力；不改行/列宽拖拽（resize）与行展开/分组/虚拟滚动主流程。
- 列多选/行多选后均按整块移动；不连续选中同样整块移动。
- 表格数据重排：行仍只发事件（消费方改数组）；列由组件改注册表顺序并发事件。
- 仅源码库层面实现；发布需另行指令。

## 9. 实施清单（上下文压缩后可据此续做）

- [x] SPEC 文档落盘 + `doc/handover/README.md` 索引
- [x] types/dataTable.ts：`DataTableProps` 增 `rowReorderSelection` / `columnSelectable` / `columnSelection` / `columnSelectOnContextMenu`
- [x] `columnRegistry.ts`：新增 `reorderMany(fromUids, toUid, position)`
- [x] `useDataTableColumnSelection.ts`：列选中状态/高亮/左键/右键事件/直接右键/暴露方法
- [x] `useDataTableReorder.ts`：行模式锁定（handle vs selection）、选中整行块拖拽（含行指示覆盖层）、选中整列块拖拽（复用列头指示箭头）
- [x] `DataTableRow.vue`：默认 Bars 三横线 SVG、`#rowreordericon` 插槽、handle cursor move、tr draggable/拖拽事件、行列选中类与 data-col-key、行指示状态
- [x] `DataTableHead.vue`：列头左键选列（非 sortable）、右键 `column-contextmenu`/直接选列、选中列类
- [x] `GDataTable.vue`：新 props/emits/expose、行指示覆盖层 DOM、根类、行右键整合、点击清列选
- [x] `GDataTable.styles.css`：行指示箭头、列选中高亮、cursor 类
- [x] spec：默认 Bars 图标/插槽/自定义类名；模式互斥与先配置先生效；selection 模式块拖拽/事件/无操作/忽略交互控件；列选中左键规则/右键事件/直接右键/多选/整块拖动/registry reorderMany
- [x] 文档：`doc/参考/数据表格.md`、`doc/组件/GDataTable.md`、showcase 行拖拽/新增列选中演示（如需）
- [x] 门禁：type-check / test / pack；浏览器验收（showcase 或 tmp demo）
- [x] 结果记录：`RESULT-2026-12-23.md` + 索引状态更新（实现中 → 待验收/已完成）

## 10. 补充需求（2026-12-23，已随 0.10.8 发布）：拖拽光标可配置 `dragCursor`

- 表级统一 prop：`GDataTable` 与 `GTable` 新增 `dragCursor?: DragCursor`（默认 `'move'` 四向箭头，保持 0.10.7 行为）。
- 取值：`DragCursor = 'move' | 'grab' | 'grabbing' | 'pointer' | 'all-scroll' | 'default' | (string & {})`（常用枚举 + 任意合法 CSS cursor 字符串）；空值回退 `move`。
- 实现：根节点写入 CSS 变量 `--g-datatable-drag-cursor` / `--g-table-drag-cursor`，所有拖拽提示规则改为 `cursor: var(--…, move)`；覆盖 GDataTable 可拖列头、行拖拽手柄、选中整行可拖行、选中整列可拖单元格；GTable 可拖列头。原生拖拽进行中的系统光标仍由浏览器控制（CSS 不可配）。
- 验证：单测断言默认/枚举/任意字符串/空值回退与 CSS 变量规则；浏览器核对计算光标。
