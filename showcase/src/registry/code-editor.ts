import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GCodeEditor',
  category: '表单',
  route: 'code-editor',
  intro: '代码编辑器：语法高亮（含 HTTP 报文）、Minimap、行移动/删除快捷键、查找替换、多级右键菜单、行标记与背景高亮、代码折叠、分屏对照、多标签与编码存取。',
  importCode: `import { GCodeEditor } from 'dingdong-ui'`,
  examples: [
    {
      group: '基础',
      title: '基础用法与语法高亮',
      description:
        '`language` 选择语法高亮语言，内置轻量分词器，无需第三方依赖。\n\n- 支持 css / js / html / vue / go / python / json / xml / http 十种高亮，默认 `text` 纯文本\n- 别名自动归一：ts / typescript / jsx / tsx → js，scss / less → css，vue3 / sfc → vue，golang → go，py → python，http-message → http，svg → xml\n- `language="http"` 按请求行 / 状态行、请求 / 响应头、空行分隔与正文高亮，正文按 Content-Type 复用 JSON / HTML / XML / CSS / JS 分词\n- 未识别的语言名回退纯文本渲染，不会报错\n- `placeholder` 在内容为空时显示占位文案；`disabled` 禁用态整体置灰、禁止编辑与工具栏操作（兼容 fieldset[disabled] 祖先），`readonly` 见「行移动、删除与自定义快捷键」节',
      keywords: ['language', 'modelValue', 'v-model', '语法高亮', 'syntax highlight', 'http', '报文高亮', '别名归一', 'placeholder', 'disabled', '纯文本回退', '代码高亮'],
      component: () => import('../demos/code-editor/BasicHighlightDemo.vue'),
      code: () => import('../demos/code-editor/BasicHighlightDemo.vue?raw')
    },
    {
      group: '基础',
      title: '工具栏与编辑操作',
      description:
        '顶部工具栏集中提供撤销重做、复制全部、粘贴、导入导出等编辑操作。\n\n- 撤销 / 重做使用自定义栈：连续输入 600ms 内合并为一步，栈上限 200；也可用 expose 的 `undo()` / `redo()`\n- 复制全部与粘贴走 Clipboard API，失败时回退 `execCommand`；复制成功 emit @copy\n- 导入读文件文本并整体替换当前内容，导出触发浏览器下载并按语言补扩展名，同时 emit @import / @export\n- `export-file-name` 默认 `code`：不含 `.` 时按归一化语言补扩展名（text→txt，ts/tsx→js、scss/less→css、py→python、golang→go、svg→xml 等别名同理），已含 `.` 时原样作为文件名\n- 工具栏可用 `show-toolbar="false"` 整体隐藏，`show-undo-redo` 只控制撤销重做按钮',
      keywords: ['showToolbar', 'show-undo-redo', 'showUndoRedo', 'undo', 'redo', 'exportFileName', '复制全部', '粘贴', '导入导出', 'import', 'export', 'copy', '工具栏'],
      component: () => import('../demos/code-editor/ToolbarOpsDemo.vue'),
      code: () => import('../demos/code-editor/ToolbarOpsDemo.vue?raw')
    },
    {
      group: '显示',
      title: '显示设置与字号缩放',
      description:
        '字体、字号、行高、Tab 宽度与标尺列可在工具栏「显示设置」中调整，全部支持 v-model 双向同步。\n\n- 字体 5 种等宽预设（JetBrains Mono / Monaco / Consolas / Fira Code / System Mono），传其他值自动追加为自定义项\n- 编辑器内 Ctrl+滚轮 或 Mod+Shift++/- 缩放字号（额外兼容小键盘 +/-），行高按比例同步，钳制在 `min-font-size`(10) ~ `max-font-size`(32)\n- `v-model:font-size` / `:line-height` / `:font-family` / `:tab-size` / `:ruler-column` 双向绑定，外部改值编辑器立即重排\n- 越界输入自动夹紧：行高 8~120、Tab 宽度 1~12、字号 `min-font-size`~`max-font-size`，外部直写与工具栏调整同一口径；demo 可把 3 / 99 / 60 灌进绑定值，编辑器按 8 / 12 / 32 渲染（外部绑定不回写）\n- `ruler-column` 为列宽标尺竖线，0 关闭；`density` 密度七档（xxs~xxl）控制工具栏与编辑区内边距',
      keywords: ['fontSize', 'font-size', 'lineHeight', 'line-height', 'tabSize', 'tab-size', 'fontFamily', 'rulerColumn', 'minFontSize', 'maxFontSize', 'density', '字号缩放', 'zoom', '显示设置', '字体'],
      component: () => import('../demos/code-editor/DisplaySettingsDemo.vue'),
      code: () => import('../demos/code-editor/DisplaySettingsDemo.vue?raw')
    },
    {
      group: '显示',
      title: '行号、软换行与不可打印字符',
      description:
        '行号列、软换行与不可打印字符三个显示开关独立控制。\n\n- `show-line-numbers` 默认开，行号列按内容宽度收窄，最小 26px\n- 悬停任意行号出现复制与标记按钮，点击复制整行（不含换行），emit @copy\n- `show-invisible` 开启后空格显示为 ·、Tab 显示为 →、换行显示为 ↵\n- `soft-wrap` 默认关：超长行横向滚动且行号列固定，高亮层随 scrollLeft 平移；开启后按可视宽度换行，行号高度与内容行对齐\n- `v-model:soft-wrap` / `v-model:show-invisible` 可与外部状态双向同步',
      keywords: ['showLineNumbers', 'show-line-numbers', 'softWrap', 'soft-wrap', 'showInvisible', 'show-invisible', '行号', '软换行', '自动换行', 'word wrap', '不可打印字符', 'whitespace'],
      component: () => import('../demos/code-editor/LineNumbersWrapDemo.vue'),
      code: () => import('../demos/code-editor/LineNumbersWrapDemo.vue?raw')
    },
    {
      group: '显示',
      title: 'Minimap 小地图',
      description:
        '右侧 Minimap 以 SVG 缩略图呈现全文轮廓，用于长文档快速定位。\n\n- `show-minimap` 默认开；宽度桌面 62px，视口 ≤640px 收窄为 42px\n- 按语法高亮 token 着色并带行形状底条，内容顶部对齐，长文件压缩适配可视高度\n- 仅当内容溢出可视高度时显示视口滑块：点击滑块外区域滑块居中跳转，按住拖动保持抓取偏移不瞬移\n- 无溢出时滑块隐藏、使用默认光标且不响应拖动',
      keywords: ['showMinimap', 'show-minimap', 'minimap', '小地图', '缩略图', '视口滑块', '长文档定位', 'overview'],
      component: () => import('../demos/code-editor/MinimapDemo.vue'),
      code: () => import('../demos/code-editor/MinimapDemo.vue?raw')
    },
    {
      group: '显示',
      title: '深色主题',
      description:
        '`theme="dark"` 在根节点切换全套暗色变量，一次到位。\n\n- 只接受 light / dark，默认 light\n- 编辑区、工具栏、显示设置菜单、查找面板、右键菜单、标记编辑浮层与二维码弹窗一并变暗\n- 颜色走 `--c-*` 调色板变量与 `--gce-*` 组件变量回退，不写死 hex，宿主换肤自动接管',
      keywords: ['theme', 'dark', '深色主题', '暗色', 'dark theme', '主题切换', '浅色'],
      component: () => import('../demos/code-editor/DarkThemeDemo.vue'),
      code: () => import('../demos/code-editor/DarkThemeDemo.vue?raw')
    },
    {
      group: '编辑效率',
      title: '行移动、删除与自定义快捷键',
      description:
        '行级编辑快捷键与全套可重配机制。\n\n- 默认 Mod+↑/↓ 移动当前行或选区覆盖的多行：选区含行尾换行时自动排除下一行，首 / 末行越界无操作，选区边界跟随移动\n- Mod+D 删除当前行或选区覆盖的多行，光标移至后续行首（末行时移到上一行首）\n- 撤销 / 重做默认 Mod+Z / Mod+Shift+Z，未自定义 redo 时额外兼容 Mod+Y（Windows 习惯）；Tab 键插入 `tab-size` 个空格（只读 / 禁用不修改）\n- `shortcuts` 可整表重配：undo / redo / search / replace / moveLineUp / moveLineDown / deleteLine / zoomIn / zoomOut / toUpperCase / toLowerCase，Mod 同时匹配 Ctrl 与 Cmd，支持 Alt+Backspace 等写法\n- readonly / disabled 下移动、删除、大小写等编辑类快捷键全部不生效',
      keywords: ['shortcuts', 'moveLineUp', 'moveLineDown', 'deleteLine', '快捷键', '移动行', '删除行', 'Mod+Y', 'redo', 'readonly', '自定义快捷键', 'keyboard shortcuts', 'Tab 键'],
      component: () => import('../demos/code-editor/LineOpsDemo.vue'),
      code: () => import('../demos/code-editor/LineOpsDemo.vue?raw')
    },
    {
      group: '编辑效率',
      title: '查找替换',
      description:
        '底部查找替换面板支持关键字、正则与选区内替换。\n\n- Ctrl/Cmd+F 打开查找、Ctrl/Cmd+H 打开替换；面板默认三行（查找、选项、替换），可收起为单行\n- 支持大小写敏感、全词、正则；非法正则有状态提示，无结果亦有提示\n- 正则替换支持 `$1`、`$&`、`$$`、`\$<name>\` 捕获语法；「替换当前」与「全部替换」均可\n- 「选区内」开启时捕获当前选区仅在范围内查找替换，无选区时提示并禁用替换\n- `search-navigation` 默认 vertical（↑/↓ 切换匹配），horizontal 用 ←/→；Enter / Shift+Enter 始终可用；`search-auto-hide` 未固定时失焦收起为底部提示，图钉固定后不再自动隐藏',
      keywords: ['search', 'replace', 'openSearch', '查找替换', 'find and replace', '正则', 'regex', '选区内替换', 'searchAutoHide', 'searchNavigation', '大小写敏感'],
      component: () => import('../demos/code-editor/FindReplaceDemo.vue'),
      code: () => import('../demos/code-editor/FindReplaceDemo.vue?raw')
    },
    {
      group: '右键菜单',
      title: '默认右键菜单',
      description:
        '不提供 `context-menu` 时使用内置默认右键菜单。\n\n- 撤销 / 重做（带快捷键标签，禁用态随栈状态）、剪切 / 复制 / 粘贴 / 全选\n- 编码转换：Base64 编码 / 解码、URL 编码 / 解码（替换选区内容）\n- Hex 编码与 Unhex 解码、大小写转换（详见「编码转换与大小写」节）\n- 背景高亮：黄 / 绿 / 蓝 / 紫 / 粉 / 红 6 色子菜单 + 取消高亮（详见「选区背景高亮」节）\n- 生成二维码（详见「二维码生成」节）；无选区时剪切 / 复制与转换类项自动禁用，只读 / 禁用态编辑类项一并禁用；悬停 / 键盘聚焦项以主题强调色高亮',
      keywords: ['contextMenu', 'contextmenu', '右键菜单', '默认菜单', 'default menu', '剪切', '复制', '粘贴', '全选', '编码转换'],
      component: () => import('../demos/code-editor/DefaultMenuDemo.vue'),
      code: () => import('../demos/code-editor/DefaultMenuDemo.vue?raw')
    },
    {
      group: '右键菜单',
      title: '编码转换与大小写',
      description:
        '右键「编码转换」「大小写转换」覆盖 Hex / Base64 / URL 与四种大小写变换。\n\n- Hex 按 UTF-8 字节编码（如「中」→ 3 字节），`hex-format` 可配前缀（如 0x）、分隔符（默认空格）与大写；另有 0xff 0x01、0xff,0x01、ff 01、ff,01、ff01 五种固定预设\n- Unhex 解码容忍 0x 前缀与空格 / 逗号 / 分号等分隔，按字节解码回 UTF-8，校验偶数长度，非法输入给出错误提示\n- Base64 / URL 编解码同样只替换当前选区\n- 大小写转换：转大写、转小写、首字母大写、反转大小写；Mod+Shift+U / Mod+Shift+L 快捷键与菜单一致，只作用选区',
      keywords: ['hexFormat', 'hex', 'unhex', 'base64', 'url encode', '编码转换', '大小写转换', 'toUpperCase', 'toLowerCase', '大小写', 'encoding'],
      component: () => import('../demos/code-editor/HexCaseDemo.vue'),
      code: () => import('../demos/code-editor/HexCaseDemo.vue?raw')
    },
    {
      group: '右键菜单',
      title: '二维码生成',
      description:
        '选中一段文本即可生成 SVG 二维码弹窗。\n\n- 纠错等级 M、字节模式，版本 1–40 按内容自动选择，内建 Reed-Solomon 纠错，无第三方依赖\n- 上限 256 个字符（按 Unicode 码点计数），超限 / 空文本 / 编码失败在弹窗内给出提示而非报错\n- 无选区时右键菜单项禁用\n- 弹窗点击遮罩、右上角关闭按钮或 Escape 关闭',
      keywords: ['openQr', '二维码', 'QR code', 'qrcode', '生成二维码', 'SVG 二维码', 'qr'],
      component: () => import('../demos/code-editor/QrCodeDemo.vue'),
      code: () => import('../demos/code-editor/QrCodeDemo.vue?raw')
    },
    {
      group: '右键菜单',
      title: '自定义右键菜单',
      description:
        '`context-menu` 整体替换默认菜单，`context-menu-extra` 在默认菜单末尾追加自定义项。\n\n- 菜单项为 `CodeEditorMenuItem`：id / label / icon / shortcut / divider / disabled / children / `action(context, api)`\n- context 提供 value / selection / selectionStart / selectionEnd / line / hasSelection；api 提供 getValue / setValue / insertText / replaceSelection / copy / openQr / focus\n- icon 内置取值：undo / redo / cut / copy / paste / selectAll / code / qr / palette / bookmark\n- 子菜单最多 5 级（第 5 级不再展开子级）；菜单自动向视口内翻转 / 平移避免溢出',
      keywords: ['contextMenu', 'contextMenuExtra', 'CodeEditorMenuItem', '自定义菜单', 'custom menu', '菜单项', '子菜单', '菜单 API', 'action', '菜单图标'],
      component: () => import('../demos/code-editor/CustomMenuDemo.vue'),
      code: () => import('../demos/code-editor/CustomMenuDemo.vue?raw')
    },
    {
      group: '标记与高亮',
      title: '行标记与书签注释',
      description:
        '`v-model:bookmarks` 管理行标记，支持注释、图标与颜色。\n\n- `CodeEditorBookmark` 为 line（1 起）/ note / icon / color；icon 7 种预设：flag / pin / hash / dot / check / warning / note\n- 悬停行号点标记图标即创建并弹出编辑浮层：注释输入、图标与 6 色颜色预设，Enter 保存、Escape 取消\n- 与默认配置一致的字段不写入覆盖字段；默认图标 / 颜色由 `bookmark-icon` / `bookmark-color` 控制，单个标记可覆盖\n- 标记行行号着色并显示圆点（title 为注释）；悬停 / 聚焦已标记图标显示浮层（行标题 + 注释 + 点击编辑提示，无注释显示「点击添加注释」），点击进入编辑\n- 外部 bookmarks 变化自动同步内部状态',
      keywords: ['bookmarks', 'v-model:bookmarks', 'bookmarkIcon', 'bookmarkColor', '标记', '书签', 'bookmark', '注释', '行标记', 'CodeEditorBookmark'],
      component: () => import('../demos/code-editor/BookmarksDemo.vue'),
      code: () => import('../demos/code-editor/BookmarksDemo.vue?raw')
    },
    {
      group: '标记与高亮',
      title: '选区背景高亮',
      description:
        '`v-model:highlights` 按文本范围施加背景色块，常用于审阅与标注。\n\n- `CodeEditorHighlightRange` 为 start / end 字符偏移 + 可选 color；6 种预设色（黄 / 绿 / 蓝 / 紫 / 粉 / 红，CSS 变量）\n- 支持跨行、软换行与不可打印字符，与语法着色、搜索匹配叠加显示\n- 选中文字后右键「背景高亮」追加（重叠区域覆盖），「取消高亮」移除与选区 / 光标相交的块\n- 编辑文本时范围按公共前后缀自动平移 / 收缩 / 删除，插入删除替换均跟随\n- 深色主题自动换用更适暗底的半透明色',
      keywords: ['highlights', 'v-model:highlights', '背景高亮', 'highlight', '选区高亮', '标注', '审阅', '颜色高亮', 'CodeEditorHighlightRange'],
      component: () => import('../demos/code-editor/HighlightsDemo.vue'),
      code: () => import('../demos/code-editor/HighlightsDemo.vue?raw')
    },
    {
      group: '结构与多文档',
      title: '代码折叠',
      description:
        '`foldable` 为结构化文本提供行折叠能力。\n\n- 默认开启；扫描 JSON、JS / TS、Go（含 golang 别名）与 XML 的可折叠区间（对象 / 数组 / 函数 / 标签）\n- 行号旁折叠按钮切换展开 / 收缩，折叠头行尾显示 ⋯；闭合括号行一并收起\n- 折叠只隐藏视图行，不改写 modelValue 源文本\n- 查找替换命中折叠区内容时自动展开定位；编辑源文本后失效的折叠状态自动清理\n- expose 的 expandAllFolds() / collapseAllFolds() 可整体展开 / 折叠',
      keywords: ['foldable', 'folding', '代码折叠', 'fold', '折叠', 'expandAllFolds', 'collapseAllFolds', '收起展开', 'code folding'],
      component: () => import('../demos/code-editor/FoldingDemo.vue'),
      code: () => import('../demos/code-editor/FoldingDemo.vue?raw')
    },
    {
      group: '结构与多文档',
      title: '分屏对照与锁定滚动',
      description:
        '`split-layout` 把同一文档渲染成左右或上下两个视图对照编辑。\n\n- horizontal 左右、vertical 上下、off 关闭（默认），支持 v-model:split-layout；关闭也可点分屏条 × 按钮\n- 两视图共享同一源文档，任一侧输入另一侧同步更新\n- `split-scroll-mode` 三态：linked 双向滚动联动、independent 各自独立（默认）、locked 锁定参考屏（参考屏固定不滚动，另一屏作为修改屏自由滚动）\n- 每屏顶部锁定按钮可切换锁定侧 / 解除；`split-lock-icon` / `split-unlock-icon` 配图标（默认 dd-lock / dd-unlock，支持 dd-* 或 FontAwesome 名），`split-lock-tooltip` / `split-unlock-tooltip` 自定义提示文案',
      keywords: ['splitLayout', 'split-layout', 'splitScrollMode', 'split-scroll-mode', '分屏', 'split view', '对照编辑', '锁定滚动', 'linked scroll', '双视图'],
      component: () => import('../demos/code-editor/SplitScrollDemo.vue'),
      code: () => import('../demos/code-editor/SplitScrollDemo.vue?raw')
    },
    {
      group: '结构与多文档',
      title: '分屏占比拖拽',
      description:
        '`split-ratio` 控制分屏第一块占比，分隔条支持拖拽与键盘微调。\n\n- 第一块占比 0~1 小数，默认 0.5 五五开，自动钳制在 0.15~0.85，支持 v-model:split-ratio 双向同步\n- 中间 6px 分隔条（role=separator）按住拖动实时调整并回写；拖拽期间锁定全局光标并禁止文本选中，抬起 / 关闭分屏 / 卸载自动清理监听\n- 双击分隔条恢复 0.5；聚焦后方向键每次微调 5%，Shift+方向键步进 10%\n- 上下分屏拖动只改内部两块高度占比，容器高度沿用原布局规则',
      keywords: ['splitRatio', 'split-ratio', 'v-model:splitRatio', '占比', '分隔条拖拽', 'split ratio', '拖拽分屏', '五五开', 'resize'],
      component: () => import('../demos/code-editor/SplitRatioDemo.vue'),
      code: () => import('../demos/code-editor/SplitRatioDemo.vue?raw')
    },
    {
      group: '结构与多文档',
      title: '多标签编辑',
      description:
        '`multi-tab` 开启标签栏，在一个编辑器里管理多份文档。\n\n- 传入非空 `tabs` 也会自动开启；标签数硬封顶 5（`max-tabs` 默认 5），超限新增被拒绝并 emit @error（默认文案「最多同时编辑 5 个标签」）\n- 支持新增（+ 按钮或 expose `addTab`）、切换、关闭（至少保留 1 个）与双击标签名重命名；标签内容与 modelValue 双向同步，可 v-model:tabs / v-model:active-tab-id\n- 每个标签可带自己的 language，切换标签时高亮语言跟随\n- Ctrl+F 查找面板勾选「所有标签」跨全部标签过滤，结果列表逐条点击即自动切换到对应标签、展开折叠并定位选中该处，也支持跨标签单处替换与全部替换\n- expose 的 `addTab(init?)` / `switchTab(id)` / `closeTab(id)` 可在标签栏外编程管理标签；多标签下工具栏打开文件会自动新建标签（单标签则替换当前内容）',
      keywords: ['multiTab', 'multi-tab', 'tabs', 'activeTabId', 'maxTabs', 'addTab', 'closeTab', 'switchTab', '多标签', 'multi tab', '标签栏', '跨标签搜索', '重命名标签'],
      component: () => import('../demos/code-editor/MultiTabDemo.vue'),
      code: () => import('../demos/code-editor/MultiTabDemo.vue?raw')
    },
    {
      group: '结构与多文档',
      title: '文件打开与另存编码',
      description:
        '工具栏导入 / 导出支持指定编码读写文件。\n\n- 打开 `open-encoding`：utf-8 / utf-16le / gbk / latin1 / utf-8-bom（默认 utf-8），文件 BOM 始终优先于所选编码\n- 打开成功同时 emit @import 与 @open-file（payload 含解码后的 encoding）\n- 另存 `save-encoding`：utf-8 / utf-8-bom / utf-16le / utf-16be / latin1，同时 emit @export 与 @save-as（payload 含 bytes 字节数组）并触发浏览器下载，无下载环境事件照常交付\n- 不支持 GBK 写出；也可用 expose `openFile()` / `saveAs(encoding?)` 编程触发\n- 多标签开启时打开文件新建标签，单标签下整体替换当前内容',
      keywords: ['openEncoding', 'open-encoding', 'saveEncoding', 'save-encoding', 'openFile', 'saveAs', 'open-file', 'save-as', '编码', 'encoding', 'GBK', 'BOM', '另存编码'],
      component: () => import('../demos/code-editor/FileEncodingDemo.vue'),
      code: () => import('../demos/code-editor/FileEncodingDemo.vue?raw')
    },
    {
      group: '集成',
      title: '事件回显：line-change / focus / blur',
      description:
        '声明式监听编辑状态事件，常用于联动行号指示、未保存提示等场景。\n\n- `@line-change` 回显光标活动行（1 起；输入、键盘移动、点击选择、替换等路径都触发）\n- `@focus` / `@blur` 透传原生 FocusEvent，可配合 `readonly` / `disabled` 观察编辑态差异（readonly 仍触发焦点事件）\n- 内容变化即 `@update:model-value`（v-model 同源）；`copy` / `error` 事件回显见「工具栏与编辑操作」与「多标签编辑」节',
      keywords: ['line-change', 'focus', 'blur', '事件', 'events', '当前行', '活动行', '焦点事件', 'update:modelValue', 'emit'],
      component: () => import('../demos/code-editor/EventsDemo.vue'),
      code: () => import('../demos/code-editor/EventsDemo.vue?raw')
    },
    {
      group: '集成',
      title: '编程式控制与布局',
      description:
        '模板 ref 暴露完整命令式 API（共 14 个），布局三件套适配不同容器场景。\n\n- expose 清单：focus()、undo()、redo()、openSearch()、addTab(init?)、closeTab(id)、switchTab(id)、openFile()、saveAs(encoding?)、expandAllFolds()、collapseAllFolds()、setSplitLayout(layout)、setSplitScrollMode(mode)\n- `addTab` / `closeTab` / `switchTab` 在「多标签编辑」节独立演示；`openFile` / `saveAs` 带编码参数的用法见「文件打开与另存编码」节\n- autoResize 默认开：内容在 min-height(默认 120px) / max-height 间自动伸缩\n- fill 撑满父容器且不写内联高度；min-height / max-height 为像素值字符串\n- 其余 emit：@update:model-value、@line-change、@focus / @blur（见「事件回显」节）、@copy / @import / @export / @error 等见对应功能节',
      keywords: ['expose', 'focus', 'undo', 'redo', 'openSearch', 'addTab', 'closeTab', 'switchTab', 'autoResize', 'fill', 'minHeight', 'maxHeight', '编程式', '命令式 API', 'ref'],
      component: () => import('../demos/code-editor/ProgrammaticDemo.vue'),
      code: () => import('../demos/code-editor/ProgrammaticDemo.vue?raw')
    }
  ]
}

export default entry
