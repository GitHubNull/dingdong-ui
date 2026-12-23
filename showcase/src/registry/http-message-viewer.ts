import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GHttpMessageViewer',
  category: '展示',
  route: 'http-message-viewer',
  intro: 'HTTP 请求/响应报文查看器：语法高亮、JSON/XML 折叠、十六进制与渲染视图、布局切换、搜索替换与右键编解码、选区高亮与行号书签、自绘截图标注。',
  importCode: `import { GHttpMessageViewer } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础用法与自动视图',
      group: '基础',
      keywords: ['request', 'response', 'requestMeta', 'responseMeta', 'view', 'auto view', 'content sniffing', '自动视图', '语法高亮', '报文查看器', 'raw pretty hex render'],
      description:
        `成对传入 request / response 报文即可开箱查看：默认标签页布局，视图按内容嗅探自动匹配。

- 不传 view 时默认为 \`"auto"\`：嗅探优先级为显式 contentType > 报文头 Content-Type > 内容探测；JSON / XML → 美化，HTML → 渲染，二进制 → 十六进制，其余 → 原始。
- 自动建议的视图标签带「自动」角标；点击视图标签手动切换即脱离自动（emit @update:view / update:requestView / update:responseView）。
- 请求面板没有「渲染」标签，嗅探建议渲染时也回退原始视图（对齐参照界面）。
- requestMeta / responseMeta 的 method、url、status、badges 渲染在标签徽标与状态区。
- 报文内容为 string 或 Uint8Array，后者供十六进制视图精确展示字节。`,
      component: () => import('../demos/http-message-viewer/BasicAutoViewDemo.vue'),
      code: () => import('../demos/http-message-viewer/BasicAutoViewDemo.vue?raw')
    },
    {
      title: '空态与文案定制',
      group: '基础',
      keywords: ['emptyRequest', 'emptyResponse', 'empty state', '空态', '无数据', 'GEmpty', '空报文', '文案定制'],
      description:
        `无报文数据时展示占满面板的空态，状态区同步提示——拦截工具里「还没选中任何请求」的默认画面。

- request / response 为 null 或零长度内容（空字符串 / 零字节）时，该面板由 GEmpty 占满剩余空间、不留白。
- 标签行状态区按侧显示「未选择请求」/「无响应内容」；分栏面板头同样显示。
- emptyRequest / emptyResponse 传 \`{ title, hint }\` 分别覆盖两侧空态标题与提示文案（本例勾选「自定义文案」查看效果）。`,
      component: () => import('../demos/http-message-viewer/EmptyStateDemo.vue'),
      code: () => import('../demos/http-message-viewer/EmptyStateDemo.vue?raw')
    },
    {
      title: '工具条：发送到、视图选项与导出',
      group: '基础',
      keywords: ['sendTargets', 'send-to', 'export', 'exportDownload', 'toolbar', '工具条', '发送到', '导出', 'download', '复制', 'PNG 导出'],
      description:
        `每个面板的工具条提供「发送到 / 视图 / 导出」三个菜单，是宿主集成的纯展示入口。

- sendTargets 缺省为编解码器 / 比较左 / 比较右三项；未传 icon 按 id 回退内置图标（dd-decoder / dd-comparer），未知 id 回退发送图标；显式传 \`[]\` 隐藏整个发送到菜单；sendTargetsByKind 可按侧覆盖。
- 「视图」菜单：换行符 / 软换行 / 行号三个勾选项（当前态显示对勾，即 showWhitespace / wordWrap / showLineNumbers 三项显示状态）+ 底部「字体设置」入口（见「渲染视图与字体设置」节）。
- 「导出」菜单 6 项：可视区 PNG / 复制可视区 / 完整 PNG / 复制完整 / 复制 / 下载；复制与下载有内置浏览器兜底，exportDownload=false 时仅 emit。
- 选中菜单项分别 emit @send-to(targetId, { kind, content }) 与 @export(format, { kind, content })。`,
      component: () => import('../demos/http-message-viewer/ToolbarDemo.vue'),
      code: () => import('../demos/http-message-viewer/ToolbarDemo.vue?raw')
    },
    {
      title: '渲染视图与字体设置',
      group: '基础',
      keywords: ['render view', 'fontSettings', 'open-font-settings', 'renderServices', 'sandbox', '渲染视图', '字体设置', 'iframe 预览', 'HTML 预览', 'saveFile', 'copyText'],
      description:
        `HTML 响应用渲染视图安全预览；字体设置弹窗按面板独立生效。

- 仅响应面板有「渲染」标签：渲染前剥离 script 标签并提示已剥离数量，iframe 以 \`sandbox="allow-same-origin allow-scripts allow-forms"\` 加载剥离后的内容；图片 / 音视频 / PDF 有对应渲染分支，也可切「源码」模式查看高亮源码（行号 / 软换行 / 复制）。
- 渲染工具条支持刷新、新标签页打开与另存；传 renderServices=\`{ saveFile, copyText }\` 可把保存 / 复制交给宿主（如 Tauri 保存对话框，本例勾选「宿主接管渲染动作」查看调用日志）。
- 未传 fontSettings 时，「字体设置」打开内置弹窗（字体族下拉或自定义、字号 8–48、行高倍数 1–2.5、实时预览、重置 / 保存），保存后只作用于该工具条所属面板，双面板各自独立。
- 传入 fontSettings 后点击仅 emit @open-font-settings，由宿主打开外部弹窗；Ctrl+滚轮档位与弹窗字号同源同步（watch fontSettings.size 回写面板字号）。`,
      component: () => import('../demos/http-message-viewer/RenderFontDemo.vue'),
      code: () => import('../demos/http-message-viewer/RenderFontDemo.vue?raw')
    },
    {
      title: '布局切换',
      group: '布局与标签',
      keywords: ['layout', 'update:layout', 'tabs', 'horizontal', 'vertical', '布局', '标签页', '左右布局', '上下布局', 'split view'],
      description:
        `在标签页 / 左右 / 上下三种布局间切换，工具条菜单与 v-model:layout 双向同步。

- layout 默认 \`"tabs"\`；工具条右侧布局按钮展开图标 + 文案菜单（标签页 / 左右布局 / 上下布局，图标分别为 DdLayoutTabs / DdLayoutColumn / DdLayoutRow），当前项高亮，点击 emit @update:layout。
- 标签页布局下工具条合并进标签行右侧；切到分栏布局后会出现独立的布局切换条（仍含截图入口）。
- 受控用法为 v-model:layout；只在内部切换也可仅监听 @update:layout。
- 分栏第一栏渲染 tabOrder[0]，与「标签拖拽换位」节联动。`,
      component: () => import('../demos/http-message-viewer/LayoutSwitchDemo.vue'),
      code: () => import('../demos/http-message-viewer/LayoutSwitchDemo.vue?raw')
    },
    {
      title: '分栏拖拽占比',
      group: '布局与标签',
      keywords: ['split', 'update:split', '分栏', '拖拽占比', 'splitter', '左右分栏', '上下分栏', 'resize'],
      description:
        `左右 / 上下分栏用分隔条拖拽调整两侧占比，默认各占 50%。

- split 默认 50（0–100），支持 v-model:split，拖拽分隔条时持续 emit @update:split。
- 拖拽两侧最小各保留 15%（GSplitter min-size 钳制边界）。
- 仅 horizontal / vertical 分栏布局存在分隔条；标签页布局没有占比概念。
- 切换布局不重置 split，回落分栏时沿用当前值。`,
      component: () => import('../demos/http-message-viewer/SplitDragDemo.vue'),
      code: () => import('../demos/http-message-viewer/SplitDragDemo.vue?raw')
    },
    {
      title: '标签拖拽换位',
      group: '布局与标签',
      keywords: ['tabOrder', 'update:tabOrder', 'activeTab', 'update:activeTab', 'keepAlive', '标签换位', '拖拽排序', '保活', '键盘移动', 'reorder tabs'],
      description:
        `调整请求 / 响应标签顺序与激活标签，支持拖拽与键盘两种操作。

- tabOrder 默认 \`['request', 'response']\`，支持 v-model:tabOrder；标签页布局下按住标签拖拽即可换位。
- 标签聚焦后按键盘 ← / → 移动当前标签位置；点击标签或回车切换激活面板。
- activeTab 支持 v-model:activeTab 受控激活（本例外部按钮可直接切激活侧）；传入值不在 tabOrder 中时自动回退到第一项。
- keepAlive 开启后，标签页布局用 v-show 保活两侧面板，切换标签保留各自滚动位置与视图选项（默认关闭，前台即时卸载）。`,
      component: () => import('../demos/http-message-viewer/TabReorderDemo.vue'),
      code: () => import('../demos/http-message-viewer/TabReorderDemo.vue?raw')
    },
    {
      title: '单面板模式',
      group: '面板与编辑',
      keywords: ['panels', 'request only', 'response only', '单面板', '单栏', '编辑场景', 'hide tabs'],
      description:
        `只显示请求或响应单个面板并占满容器，适合只关心一侧的编辑场景。

- panels 取 \`"request" | "response"\`：标签头与布局切换入口全部隐藏，工具条内嵌在视图行右侧。
- 截图菜单只剩「当前可视区 / 完整长图」两项（panels 非 both 时）。
- 搜索快捷键、Ctrl+滚轮等交互只作用于这一个面板。
- 与 editable、view 等 props 自由组合，常用于高并发 fuzz 配置的请求编辑页。`,
      component: () => import('../demos/http-message-viewer/SinglePanelDemo.vue'),
      code: () => import('../demos/http-message-viewer/SinglePanelDemo.vue?raw')
    },
    {
      title: '报文编辑与撤销重做',
      group: '面板与编辑',
      keywords: ['editable', 'editableRequest', 'editableResponse', 'update:request', 'update:response', 'maxUndoSteps', 'undo', 'redo', '撤销', '重做', '编辑报文'],
      description:
        `editable 开启后面板可直接编辑报文并回写宿主，支持撤销重做。

- editable 默认 true；editableRequest / editableResponse 可按侧覆盖（本例请求可编辑、响应只读）。
- 原始视图以透明 textarea 覆盖层编辑（软换行时改用 grid 同格叠放保持行高对齐）；美化视图编辑态复用该编辑层展示格式化文本；十六进制视图按字节编辑。
- 每次修改 emit @update:request / update:response（payload 为完整报文，含头部），需宿主写回（v-model）才能保留。
- Ctrl+Z 撤销、Ctrl+Y（或 Ctrl+Shift+Z）重做，maxUndoSteps 默认 5（本例可切换 3 / 5 / 10）；编辑前压快照，连续输入按时间窗合并，IME 整段输入算一步。
- 编辑态禁用虚拟滚动；渲染视图不可编辑。`,
      component: () => import('../demos/http-message-viewer/EditUndoDemo.vue'),
      code: () => import('../demos/http-message-viewer/EditUndoDemo.vue?raw')
    },
    {
      title: '底部搜索栏',
      group: '搜索与编解码',
      keywords: ['search', 'search-state', 'shortcut', 'ctrl+f', 'searchDefaults', 'regex', '正则', '搜索', '匹配计数', 'match count'],
      description:
        `面板底部内置搜索栏：默认展开、可收起为细条，支持正则与匹配计数。

- 默认展开；点收起按钮后底部保留 17px 热区（提示条 + 抓手），悬停 150ms 预热展开、离开 300ms 收回，点击 / 回车立即展开；图钉固定后不再自动收起；touch 设备（hover:none）禁用悬停。
- shortcut 默认 \`"ctrl+f"\`（支持 meta / alt / shift 组合），作用于当前面板并自动聚焦全选查询词；传空串禁用（本例可切换 ctrl+f / alt+f / 禁用）；输入防抖 150ms。
- 齿轮弹层四项：正则、大小写敏感、全字匹配、自动滚动；searchDefaults 可预设这三项开关；匹配计数按 current / total 显示，上 / 下按钮或回车切换匹配，Esc 清空。
- 原始 / 美化视图按展示文本搜索（搜索前自动展开全部折叠节点）；十六进制视图走自带字节搜索（计数经 search-results 回传）；每次变化 emit @search-state({ query, options, matchCount, activeIndex }, kind)。`,
      component: () => import('../demos/http-message-viewer/SearchBarDemo.vue'),
      code: () => import('../demos/http-message-viewer/SearchBarDemo.vue?raw')
    },
    {
      title: '右键编解码',
      group: '搜索与编解码',
      keywords: ['contextMenu', 'base64', 'url encode', 'html entity', 'unicode', 'hex', '编解码', '环形菜单', 'radial menu', 'decode', 'encode', '右键'],
      description:
        `选中报文文本后右键，用环形菜单做 Base64 / URL / HTML 实体 / Unicode / Hex 编解码。

- contextMenu 默认 \`"library"\`：右键弹出 GRadialMenu，「编码 · …」「解码 · …」两个子菜单各含 5 种编解码项。
- 未选中文本时编解码项禁用（径向菜单照常弹出）。
- 结果在弹窗中展示：可切换软换行（默认开）与换行符显示；失败时（如非法 Base64）单独显示错误信息；底部「复制」按钮一键复制结果。
- 十六进制视图同样可唤起；contextMenu=\`"none"\` 禁用、\`"custom"\` 改发事件（见「宿主集成」节）。`,
      component: () => import('../demos/http-message-viewer/CodecRadialDemo.vue'),
      code: () => import('../demos/http-message-viewer/CodecRadialDemo.vue?raw')
    },
    {
      title: '路径筛选（JSONPath / XPath）',
      group: '搜索与编解码',
      keywords: ['JSONPath', 'XPath', 'node-select', '路径筛选', 'json path', 'xml path', '筛选', 'filter', '表达式'],
      description:
        `美化视图选中父节点后，右键用 JSONPath / XPath 实时筛选 body。

- 仅美化视图可用：点击行首折叠箭头选中 JSON 对象 / 数组或 XML 元素（同时 emit @node-select），随后在报文区右键，环形菜单出现「JSONPath」（JSON body）或「XPath」（XML body）项。
- 弹窗表达式由选中节点路径自动反推（pathOfNode），可手动修改；对 body 实时求值并预览全部匹配值，语法错误即时提示。
- 结果区支持一键复制；无匹配或报错时复制按钮禁用。
- 字段名链带同名索引（如数组下标），JSONPath 为组件内置子集求值器，非完整规范。`,
      component: () => import('../demos/http-message-viewer/PathFilterDemo.vue'),
      code: () => import('../demos/http-message-viewer/PathFilterDemo.vue?raw')
    },
    {
      title: '报文替换',
      group: '报文替换',
      keywords: ['replace', '替换', '正则替换', '捕获组', 'capture group', '全文替换', '选区替换', 'replace all', 'update:request'],
      description:
        `搜索栏下方的替换行直接改写报文：支持正则捕获组与全文 / 选区范围。

- 替换行 5 个纯图标按钮：范围切换（全文 / 选区，aria-pressed 标识）、替换上一个、替换下一个、替换当前、全部替换（无查询词时后四个禁用）；图标为定制 SVG，均带 title / aria-label。
- 关键词模式按字面量替换（不展开 $1）；正则模式支持 $1–$99 与 $& 模板展开；零宽匹配自动跳过防死循环；齿轮的正则 / 大小写 / 全词开关与搜索计数共用。
- 替换基于完整原始报文文本（含头部），成功后直接回写当前报文并沿面板向上 emit @update:request / update:response，同时刷新匹配计数、维护连续替换游标；没有独立「应用 / 重置」按钮。
- 选区范围严格只替换完全落在原始报文选区内的匹配（raw 编辑态读 textarea 选区，长度差会同步选区边界）；十六进制视图自动关闭替换行（replaceEnabled 缺省 true）。
- 内部细节：上次替换条数由面板层 lastReplaceCount 句柄维护，供内部测试断言；查看器未将其列入对外 expose，宿主以 update:request / update:response 回写结果为准。`,
      component: () => import('../demos/http-message-viewer/ReplaceDemo.vue'),
      code: () => import('../demos/http-message-viewer/ReplaceDemo.vue?raw')
    },
    {
      title: 'Header / Body 整体折叠',
      group: 'Pretty 显示增强',
      keywords: ['collapse', 'expand', '折叠', '展开', 'fold', 'section fold', 'header fold', 'body fold', 'expand-all', 'collapse-all'],
      description:
        `美化视图顶部工具条可把 Header 或 Body 整体折叠，只看关心的一段。

- pretty-section-bar 提供 toggle-header-section 与 toggle-body-section 两个独立开关，默认均展开（aria-expanded=true）；Header 折叠后只保留起始状态行，Body 折叠隐藏全部正文行（含头体间空行）。
- expand-all 同时展开节点与 Header / Body 两个区块；collapse-all 只折叠 JSON / XML 节点，不影响区块开关——两者相互独立。
- 全部只过滤 Pretty 显示行并保留原始行号，不改动报文数据，也不触发 @update:request / update:response。
- editable 时美化视图复用原始编辑层，不显示该工具条。`,
      component: () => import('../demos/http-message-viewer/SectionFoldDemo.vue'),
      code: () => import('../demos/http-message-viewer/SectionFoldDemo.vue?raw')
    },
    {
      title: '低价值头隐藏',
      group: 'Pretty 显示增强',
      keywords: ['noise headers', 'hideNoiseHeaders', 'extraNoiseHeaders', 'defaultNoiseHeaders', 'headerViewOptions', '低价值头', '隐藏头', 'sec-fetch', 'connection'],
      description:
        `一键隐藏 Connection、Sec-Fetch-* 等低价值头，让关键头更醒目。

- 仅 Header 展开时显示 toggle-noise-headers 开关（aria-pressed）：开启后隐藏命中头及其续行（缩进续行跟随所属头），保留起始行与空分隔行。
- 按钮旁括号内为命中总数，开启后 hidden-header-count 显示「已隐藏 N 条低价值头」（N 为头字段数，不含续行）。
- 内置 20 项低价值头清单；Host、Content-Type、Content-Length、Cookie、Authorization、Date 等关键头不在列表内。
- headerViewOptions.extraNoiseHeaders 追加（trim + 大小写不敏感去重），defaultNoiseHeaders 整体覆盖内置清单，hideNoiseHeaders 设初始开启；仅作用于美化视图显示，不改数据。`,
      component: () => import('../demos/http-message-viewer/NoiseHeadersDemo.vue'),
      code: () => import('../demos/http-message-viewer/NoiseHeadersDemo.vue?raw')
    },
    {
      title: 'Header 时间本地化',
      group: 'Pretty 显示增强',
      keywords: ['localizeDates', 'dateFormat', 'date localization', '时间本地化', '时区', 'GMT', 'date format', 'headerViewOptions', '时间格式'],
      description:
        `把 GMT 时间头按本地时区重排显示，格式令牌可自定义。

- toggle-date-localize（aria-pressed，默认关）只对美化非编辑视图的 Header 行生效，字段限定 Date、Last-Modified、If-Modified-Since、If-Unmodified-Since、Expires（字段名前缀原样保留）。
- 开启时出现 date-format-input 可实时改格式；默认 \`YYYY-MM-DD HH:mm:ss.SSSS\`，支持 YYYY / MM / M / DD / D / HH / H / mm / m / ss / s 与 S+（取毫秒三位后补零，不伪造更高精度）。
- 非法日期与纯秒数头值（如 Retry-After、Age）不转换、保留原文；raw / hex 视图与报文 content 始终为原始 GMT 文本。
- headerViewOptions.localizeDates / dateFormat 设初始值，且更新这两个字段不会重置用户在工具条上的开关状态。`,
      component: () => import('../demos/http-message-viewer/DateLocalizeDemo.vue'),
      code: () => import('../demos/http-message-viewer/DateLocalizeDemo.vue?raw')
    },
    {
      title: 'Ctrl + 滚轮缩放字号',
      group: '阅读体验',
      keywords: ['wheelZoom', '字号缩放', 'zoom', 'font size', '滚轮', 'ctrl wheel', '缩放', 'fontSize'],
      description:
        `按住 Ctrl 滚轮即可在字号档位间缩放报文，双面板互不影响。

- wheelZoom 默认 true：滚轮在报文区且按下 Ctrl 时 preventDefault，按 12 / 13 / 14 / 16 / 18px 档位跳变（初值 13px）；悬浮哪个面板就只缩放哪个，双面板各自独立。
- 缩放写入面板 CSS 变量，与工具条「字体设置」弹窗的字号同源，弹窗初值取自当前档位。
- 传 false 后不拦截滚轮，恢复浏览器默认缩放行为。
- 渲染视图 iframe 内不受字号设置影响。`,
      component: () => import('../demos/http-message-viewer/WheelZoomDemo.vue'),
      code: () => import('../demos/http-message-viewer/WheelZoomDemo.vue?raw')
    },
    {
      title: '大报文虚拟滚动',
      group: '阅读体验',
      keywords: ['virtual scroll', '虚拟滚动', '大报文', 'performance', '2000 行', 'wordWrap', '长报文', 'virtual scroller'],
      description:
        `超过 2000 行的大报文自动启用虚拟滚动，保持滚动流畅。

- 行数超过阈值（HTTP_VIRTUAL_THRESHOLD = 2000）且未开软换行时，原始 / 美化视图切换为 GVirtualScroller，只渲染可视区附近行（行高 20px，滚动定位照常可用）。
- 编辑态禁用虚拟滚动：textarea 覆盖层需要完整行渲染才能对齐；开启软换行（wordWrap）时行高不可预算，同样不启用。
- 判定口径不同：原始视图看 content 物理行数，美化视图看折叠与区块过滤后的显示行数。
- 本例响应约 2200 行并显式 word-wrap=false，可直接体验。`,
      component: () => import('../demos/http-message-viewer/VirtualScrollDemo.vue'),
      code: () => import('../demos/http-message-viewer/VirtualScrollDemo.vue?raw')
    },
    {
      title: '选区高亮',
      group: '高亮与书签',
      keywords: ['highlights', 'update:highlights', 'highlightable', 'clearHighlights', '选区高亮', '高亮', '打码', '标记', 'highlight range', '色板'],
      description:
        `选中报文文本即可打背景色，适合做敏感字段标注与共享前标记。

- v-model:highlights 按 \`{ request, response }\` 分侧隔离（值为 HttpHighlightRange[]），也支持不传走非受控内部维护。
- 原始 / 美化非编辑视图选中可打印文本（非纯空白、无控制字符）松开后弹出 compact 色板：6 常规色 + 6 荧光色 + 自定义取色 + 清除当前 + 清除全部；编辑态读取 textarea 选区。
- start / end 为该视图规范行文本偏移：raw 为原始 content 字符偏移，pretty 为格式化行 join 换行后的偏移，两侧语义不同源。
- Hex 视图与空面板自动禁用；highlightable=false 可整体关闭。
- 高亮底色会随截图与 PNG 导出一起渲染到画布。
- 内部细节：面板层持有 clearHighlights() 句柄供内部清理，查看器未将其列入对外 expose（对外仅 getPanelState / openScreenshot / captureScreenshot）。`,
      component: () => import('../demos/http-message-viewer/HighlightDemo.vue'),
      code: () => import('../demos/http-message-viewer/HighlightDemo.vue?raw')
    },
    {
      title: '行号书签注释',
      group: '高亮与书签',
      keywords: ['bookmarks', 'update:bookmarks', 'bookmarkable', 'bookmarkIcon', 'bookmarkColor', 'openBookmark', '书签', '注释', '行号', 'gutter', '备注'],
      description:
        `点击行号槽为关键行添加带备注的书签，悬停即可回看。

- v-model:bookmarks 按 \`{ request, response }\` 分侧隔离；书签为 CodeEditorBookmark（line / note? / icon? / color?）。
- 点击行号槽空白或行号处弹出注释编辑弹层：备注文本 + 7 种图标（flag / pin / hash / dot / check / warning / note）+ 6 种预设颜色，可保存 / 删除 / 取消；槽内显示彩色书签图标。
- 悬停书签图标弹出备注气泡；行号悬停出现的「复制当前行」按钮带 .stop，点击只复制该行并短暂显示 ✓，不会触发书签。
- Hex 视图禁用；bookmarkIcon / bookmarkColor 设缺省图标与颜色（默认 flag / 主题蓝）。
- 内部细节：面板层提供 openBookmark(line) 句柄供内部定位书签，查看器未将其列入对外 expose。`,
      component: () => import('../demos/http-message-viewer/BookmarkDemo.vue'),
      code: () => import('../demos/http-message-viewer/BookmarkDemo.vue?raw')
    },
    {
      title: '截图入口与六种范围',
      group: '截图与标注',
      keywords: ['screenshot', '截图', '长图', '拼接', 'scope', 'current', 'scroll', 'horizontal', 'vertical', 'screenshot-menu', '标注'],
      description:
        `工具条相机按钮是统一截图入口，六种范围覆盖单面板、单侧与拼接长图。

- 相机按钮 data-testid=\`"screenshot-menu-btn"\`（图标 + 「截图标注」提示），位于标签行 / 布局条 / 单面板视图行右侧；展开与其他工具条菜单一致的竖向下拉菜单（data-testid=\`"screenshot-menu"\`）。
- 6 个范围项均为左侧范围图标 + 短文案，data-testid 形如 \`screenshot-scope-request\`：current 当前可视区 / request 请求报文 / response 响应报文 / horizontal 左右拼接 / vertical 上下拼接 / scroll 完整长图。
- 单面板（panels 非 both）仅显示 current 与 scroll 两项；选中即收起菜单。
- 报文按 token 语法色、行号、书签色条与选区高亮自绘到 Canvas：不走 DOM 截图、不调 getDisplayMedia、零授权弹窗；超长报文分块绘制，画布边长限制在 16384px 内等比缩放。
- horizontal 为左右拼接等宽两列（统一列宽重算换行），vertical 严格等宽上下堆叠，scroll 为完整长图纵向拼接。`,
      component: () => import('../demos/http-message-viewer/ScreenshotScopesDemo.vue'),
      code: () => import('../demos/http-message-viewer/ScreenshotScopesDemo.vue?raw')
    },
    {
      title: '标注、水印与导出',
      group: '截图与标注',
      keywords: ['screenshotWatermark', 'screenshotFilename', 'screenshot-copied', 'watermark', '水印', '标注', 'annotator', '导出 PNG', 'saveBlob', 'annotation'],
      description:
        `截图在全屏标注弹窗中继续加工：标注、水印、另存与复制一站完成。

- 弹窗为 GModal size=\`"xlarge"\`（可最大化并跨关闭保持、可拖动、右下角缩放、compact 页头），内嵌 GScreenshotAnnotator fill 模式填满工作区；标注工具（方框 / 箭头 / 画笔 / 打码 / 文字 / 序号 / 荧光笔 / 标尺参考线等）详见 GScreenshotAnnotator 页面。
- screenshotWatermark 作为打开弹窗时的默认水印配置（可在标注器内再改，水印随导出叠加）。
- 另存默认触发浏览器下载；传 screenshotServices.saveBlob 交给宿主；文件名前缀取 screenshotFilename（默认 \`"http-message"\`，自动补 -\`<scope>\`.png）。
- 复制优先 navigator.clipboard 写 PNG，完成后 emit @screenshot-copied(success)。
- 导出菜单的「可视区 PNG / 完整 PNG」在 builtinScreenshot=true 时直接打开对应标注弹窗，「复制可视区 / 复制完整」渲染后直接复制。`,
      component: () => import('../demos/http-message-viewer/ScreenshotAnnotateDemo.vue'),
      code: () => import('../demos/http-message-viewer/ScreenshotAnnotateDemo.vue?raw')
    },
    {
      title: '编程式截图与服务接管',
      group: '截图与标注',
      keywords: ['openScreenshot', 'captureScreenshot', 'builtinScreenshot', 'screenshotServices', '编程式截图', 'dataURL', 'expose', 'saveBlob', 'copyBlob', 'host takeover'],
      description:
        `通过 expose 编程截图，或由宿主完全接管截图的保存与复制。

- expose openScreenshot(scope=\`"current"\`, mode=\`"full"\`)：渲染并打开标注弹窗；captureScreenshot(scope, mode)：渲染后返回 PNG dataURL，不弹窗。
- scope 六值：current / request / response / horizontal / vertical / scroll；mode 取 \`"full"\`（完整报文）或 \`"visible"\`（当前可视区）。
- screenshotServices=\`{ saveBlob, copyBlob }\` 接管标注器内的另存与剪贴板复制。
- builtinScreenshot=false 时，导出菜单 4 个 PNG 项（visiblePng / copyVisible / fullPng / copyFull）全部只 emit @export，由宿主自行渲染。
- 与「工具条」节联动：非 PNG 的复制 / 下载项不受 builtinScreenshot 影响。`,
      component: () => import('../demos/http-message-viewer/ScreenshotApiDemo.vue'),
      code: () => import('../demos/http-message-viewer/ScreenshotApiDemo.vue?raw')
    },
    {
      title: '宿主集成：扩展点与插槽',
      group: '宿主集成',
      keywords: ['hideToolbar', 'contextMenu', 'extraViews', 'extraViewsByKind', 'sendTargetsByKind', 'banner slot', 'getPanelState', '插槽', 'slot', '宿主集成', 'host integration', 'requestView'],
      description:
        `一组把查看器嵌入宿主应用的扩展点：插槽、自定义右键、额外视图与按侧配置——通常是接入本组件的最后一步。

- banner-request / banner-response 插槽渲染在对应面板视图行下方（本例为来源与耗时提示条）。
- contextMenu：默认 \`"library"\`（内置编解码环形菜单）；\`"none"\` 完全禁用；\`"custom"\` 阻止默认菜单并 emit @context-menu({ x, y, kind })。
- extraViews / extraViewsByKind 在视图标签行追加自定义页签（元素 \`{ id, label, view? }\`，缺省 raw；本例按侧追加：请求侧「流水线结果」、响应侧「解码预览」，适合挂手动流水线结果页）。
- sendTargetsByKind 按侧覆盖发送到目标；editableRequest / editableResponse 按侧覆盖编辑；requestView / responseView 按侧覆盖默认视图（本例勾选「请求锁定 Hex」体验）。
- hideToolbar 隐藏全部工具条与截图入口（纯只读嵌入场景）。
- expose getPanelState(kind) 读取面板内部显示状态（视图、行号、软换行、换行符、字号等，本例点击按钮查看读取结果），适合宿主持久化阅读偏好。`,
      component: () => import('../demos/http-message-viewer/HostIntegrationDemo.vue'),
      code: () => import('../demos/http-message-viewer/HostIntegrationDemo.vue?raw')
    }
  ]
}

export default entry
