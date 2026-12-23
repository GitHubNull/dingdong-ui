# 任务交接文档

## 索引

| 日期 | 任务 | 状态 | 文档 |
| --- | --- | --- | --- |
| 2026-11-29 | 布局组件建设：`GStack`、`GGrid`、`GPageLayout`、`GViewStack`、`GSpacer` 及可选组件 | 已完成（随 `v0.4.0` 发布） | [HANDOVER.md](layout-components/HANDOVER.md) / [实现结果](layout-components/RESULT-2026-11-29.md) |
| 2026-12-01 | PrimeVue v5 组件复刻：12 个 `G` 前缀组件并列新增（DataTable/Tree/TreeTable/PickList 等） | 已完成（门禁+浏览器验收通过，未提交未发布） | [HANDOVER.md](primevue-parity/HANDOVER.md) / [实现结果](primevue-parity/RESULT-2026-12-01.md) |
| 2026-12-01 | PrimeVue 体验对齐：官方效果比对进化、showcase 展示站、AI 组件文档（doc/组件 + llms.txt） | 已完成（门禁+浏览器验收通过；含未实现清单，未提交未发布） | [HANDOVER.md](primevue-experience-parity/HANDOVER.md) / [实现结果](primevue-experience-parity/RESULT-2026-12-01.md) |
| 2026-12-02 | Showcase 官方演示对齐：12 组件 162 节 1:1 补齐 + 键盘导航/分页容器/冻结行/flex 滚动 | 已完成（门禁+浏览器验收通过，未提交未发布） | [HANDOVER.md](showcase-official-alignment/HANDOVER.md) / [实现结果](showcase-official-alignment/RESULT.md) |
| 2026-12-12 | HTTP 报文查看器：`GHttpMessageViewer` 复合组件（高亮/折叠/搜索/编解码/路径筛选/布局切换/编辑撤销）+ Ctrl+滚轮缩放、搜索栏热区优化、行号槽紧凑化与单行复制 | 已完成（`0.7.0` / `0.7.1` 发布） | [HANDOVER.md](http-message-viewer/HANDOVER.md) |
| 2026-12-23 | GDataTable 行列拖拽换序：列头拖拽光标/指示箭头、行手柄图标 Bars 化可定制、Excel 式选中整行/整列拖拽（含显式互斥模式与右键选列） | 已完成（随 `0.10.7` 发布） | [HANDOVER.md](table-drag-reorder/HANDOVER.md) |
| 2026-12-23 | GTooltip 富内容/配色/时长、GCodeEditor 折叠/分屏/Hex/大小写/多标签/编码存取、GHttpMessageViewer 报文替换与 Header/Body 显示增强 | 已完成（随 `0.12.0` 发布） | [HANDOVER.md](tooltip-codeeditor-httpviewer-enhance/HANDOVER.md) / [实现结果](tooltip-codeeditor-httpviewer-enhance/RESULT-2026-12-23.md) |
| 2026-12-23 | GHttpMessageViewer 选区高亮/行号注释/自绘截图、GScreenshotAnnotator 全量标注能力（选择编辑/荧光笔/标尺/参考线/吸附/小地图/缩放） | 已完成（随 `0.13.0` 发布） | [HANDOVER.md](http-viewer-annotations-screenshot/HANDOVER.md) / [实现结果](http-viewer-annotations-screenshot/RESULT-2026-12-23.md) |

## 命名约定

```text
doc/handover/
└── <task-slug>/
    ├── HANDOVER.md
    └── assets/          # 可选：截图、测试证据等
```

- `<task-slug>` 使用稳定的英文短横线命名，不要用日期或版本号代替任务语义。
- 每个任务只保留一个入口 `HANDOVER.md`；内容过长时拆成同目录的附属文档，并由入口链接。
- 状态建议使用：`方案待实现`、`实现中`、`待验收`、`已完成`、`已搁置`。
- 新增或更新交接文档时同步维护本索引。