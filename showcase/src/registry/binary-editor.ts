import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GBinaryEditor',
  category: '展示',
  route: 'binary-editor',
  intro: '按「读懂字节 → 修改字节 → 查找定位 → 解析结构 → 接入宿主」循序学习。每节使用独立数据，只讲一个主题；先按步骤操作，再观察结果，最后查看同源代码。组件只做定长覆写，不插入或删除字节。',
  importCode: `import { GBinaryEditor } from 'dingdong-ui'`,
  examples: [
    {
      group: '一、先读懂字节',
      title: '01 · 偏移、Hex、ASCII 与状态栏',
      description: '从最小内存数据开始：左侧偏移是该行首字节的位置，中间是十六进制，右侧是同一字节的可打印 ASCII。点击两区的任意字节，观察同步光标和底部的偏移、十进制、二进制值。本节关闭解析侧栏和小地图，适合先核对协议魔数；非打印字节显示点号，并非数据被改成了点。',
      component: () => import('../demos/binary-editor/BasicDemo.vue'),
      code: () => import('../demos/binary-editor/BasicDemo.vue?raw')
    },
    {
      group: '一、先读懂字节',
      title: '02 · 自动、8 列、16 列与短行对齐',
      description: '工具条的自动 / 8 / 16 决定每行字节数，不会修改数据。自动模式根据网格可用宽度在 8 与 16 间切换；手动 16 列在窄容器内可横向滚动。17 字节样本让最后一行只剩一个真实字节，仍保留完整列宽，适合检查协议尾部而不误读补零。',
      component: () => import('../demos/binary-editor/ColumnsDemo.vue'),
      code: () => import('../demos/binary-editor/ColumnsDemo.vue?raw')
    },
    {
      group: '一、先读懂字节',
      title: '03 · 光标导航与键盘步进',
      description: '先点击网格获得焦点，再用方向键移动；上下键跨一行，Home / End 到当前行首尾，Ctrl+Home / End 到文档首尾，PageUp / Down 固定跨 16 行。用于按偏移逐字节审阅，不依赖鼠标。导航不改变内容；在输入框中保留输入框自己的键盘行为。',
      component: () => import('../demos/binary-editor/NavigationDemo.vue'),
      code: () => import('../demos/binary-editor/NavigationDemo.vue?raw')
    },
    {
      group: '一、先读懂字节',
      title: '04 · 拖选、Shift 扩选与程序选区',
      description: '选区是包含起止端点的字节区间；Hex 与 ASCII 共享同一选区。拖动、Shift+点击、Shift+方向键或 Ctrl+A 都能选择；按钮演示 `selectRange(4, 11)`，预期为 8 B。用于选取完整字段再复制或填充；反向选择也会归一化为递增区间。',
      component: () => import('../demos/binary-editor/SelectionDemo.vue'),
      code: () => import('../demos/binary-editor/SelectionDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '05 · Hex 两位输入与半字节取消',
      description: '点击偏移 0 的 Hex 字节，依次输入 A、B：第一位显示 A_，第二位才提交 AB，并移动到下一字节。Esc 取消未提交的半字节。适合改标志位或魔数；不支持插入、删除，非十六进制键不会写入，文档末尾不会延长。',
      component: () => import('../demos/binary-editor/HexEditDemo.vue'),
      code: () => import('../demos/binary-editor/HexEditDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '06 · ASCII 可打印字符覆写',
      description: '点击 ASCII 区的 H，输入 Z，Hex 同步从 48 变为 5A。用于修改固定宽度的英文协议字段。直接键入只接受 ASCII 32–126，不是中文或多字节文本编辑器；UTF-8 文本粘贴在单独一节解释。',
      component: () => import('../demos/binary-editor/AsciiEditDemo.vue'),
      code: () => import('../demos/binary-editor/AsciiEditDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '07 · 双击内联编辑与确认方式',
      description: '双击 Hex 单元格，出现最多两位的内联输入框。输入 FF 后 Enter 或 Tab 提交并前进；失焦提交但不前进；Esc 取消。适合准确修改某一字节，不需要连续键入。无效字符会被过滤；本节显示实际字节值以便确认提交结果。',
      component: () => import('../demos/binary-editor/InlineEditDemo.vue'),
      code: () => import('../demos/binary-editor/InlineEditDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '08 · 撤销、重做与脏字节',
      description: '修改字节后出现脏标记，Ctrl+Z 撤销，Ctrl+Y 或 Ctrl+Shift+Z 重做；工具条提供同样入口。本节将 `maxHistory` 设为 3，连续做 4 次修改只能回退最近 3 步，默认上限则是 200。块填充或全部替换作为一次历史操作；撤销后再编辑会清空重做分支。',
      component: () => import('../demos/binary-editor/HistoryDemo.vue'),
      code: () => import('../demos/binary-editor/HistoryDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '09 · 复制 Hex 与逐行复制',
      description: '选择 0–3 后点复制 Hex 或 Ctrl+C，再粘贴到本节文本框，预期为 4D 5A 90 00。悬停行偏移旁的复制按钮可以复制整行实际字节。适合提交故障报告或构造协议样本；仅光标时复制当前字节，短行不会复制不存在的补位。',
      component: () => import('../demos/binary-editor/CopyHexDemo.vue'),
      code: () => import('../demos/binary-editor/CopyHexDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '10 · 原始字节复制与浏览器降级',
      description: '复制原始字节或 Ctrl+Shift+C 尝试同时写入二进制 MIME 与 Hex 文本。用于向支持自定义剪贴板类型的宿主传递二进制；普通文本框只能观察文本部分。浏览器不支持或拒绝该 MIME 时会降级为 Hex 文本，不保证任意桌面程序都能接收原始字节。',
      component: () => import('../demos/binary-editor/CopyBytesDemo.vue'),
      code: () => import('../demos/binary-editor/CopyBytesDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '11 · 粘贴覆写、UTF-8 与尾部截断',
      description: '复制文本框中的 DE AD BE EF，选中偏移 2，再点击粘贴或 Ctrl+V，预期从偏移 2 覆写四字节。合法 Hex 优先按字节解析，否则按 UTF-8 编码。粘贴长度不是选区长度：会从选区起点连续写入，超出文档尾部的部分截断；本节不自动改用户剪贴板。',
      component: () => import('../demos/binary-editor/PasteDemo.vue'),
      code: () => import('../demos/binary-editor/PasteDemo.vue?raw')
    },
    {
      group: '二、逐字节修改与块操作',
      title: '12 · 单字节填充整个选区',
      description: '先选择 4–7，再打开填充输入 FF，四个字节都变为 FF。适合清零保留区或给固定长度区域写入测试标记；不是重复多字节模式。填充严格覆盖选区，只有一个光标时覆盖一个字节，一次撤销恢复整块。',
      component: () => import('../demos/binary-editor/FillDemo.vue'),
      code: () => import('../demos/binary-editor/FillDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '13 · Hex 搜索与跨行匹配',
      description: '打开查找并输入 DE AD BE EF，样本在偏移 6 和 20 各命中一次，其中第一次跨越 8 字节行边界。上下结果按钮循环定位，清空查询取消匹配。适合查魔数；支持连续 Hex、空格等分隔及 0x 前缀，不支持通配符或正则；奇数位、非法字符会提示错误。',
      component: () => import('../demos/binary-editor/HexSearchDemo.vue'),
      code: () => import('../demos/binary-editor/HexSearchDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '14 · 文本搜索、大小写与无结果',
      description: '选择 Text 模式输入 Hello，不区分大小写时命中 Hello / HELLO / hello 三处；打开区分大小写后只剩一处。再搜索 missing 观察零结果。文本按 UTF-8 转为字节，仅 ASCII 大小写折叠；适合找固定英文标识，不做正则或 Unicode 语言学匹配。',
      component: () => import('../demos/binary-editor/TextSearchDemo.vue'),
      code: () => import('../demos/binary-editor/TextSearchDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '15 · 替换当前与定长覆写语义',
      description: 'Ctrl+H 打开替换，Text 搜索 Hello，替换为 World，然后只替换当前。样本的另外两处 Hello 保持不变。建议替换前后字节数相同：短替换保留匹配后部，长替换会覆盖相邻字节，绝不是文本插入；适合修改固定宽度协议字段。',
      component: () => import('../demos/binary-editor/ReplaceCurrentDemo.vue'),
      code: () => import('../demos/binary-editor/ReplaceCurrentDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '16 · 全部替换与一次撤销',
      description: 'Text 搜索 PING，替换为 PONG，再点全部替换，三处都会改变且长度不变；一次 Ctrl+Z 撤销这一批。适合统一固定宽度标记。操作使用当时的匹配列表，不递归匹配新内容；重叠匹配或长替换可能相互覆盖，应先检查命中范围。',
      component: () => import('../demos/binary-editor/ReplaceAllDemo.vue'),
      code: () => import('../demos/binary-editor/ReplaceAllDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '17 · 偏移跳转与输入校验',
      description: 'Ctrl+G 或跳转按钮打开偏移输入：0x20、$20、20h 和十进制 32 都定位到同一字节。纯数字优先当十进制，避免把 20 误读成 0x20。越界或非法输入在浮层提示；业务代码可用 `goToOffset(32)` 定位，该方法会夹紧到有效范围。',
      component: () => import('../demos/binary-editor/GotoDemo.vue'),
      code: () => import('../demos/binary-editor/GotoDemo.vue?raw')
    },
    {
      group: '三、搜索、替换与定位',
      title: '18 · 书签命名、跳转与受控列表',
      description: '打开书签标签，输入名称添加当前位置；选择一段再添加会记录区间长度，点击列表跳转并选中该区间。Ctrl+B 按光标偏移增删书签，行内删除按钮可移除指定项。适合反复检查帧头与载荷；`v-model:bookmarks` 由宿主保存，不是组件自动落盘。',
      component: () => import('../demos/binary-editor/BookmarksDemo.vue'),
      code: () => import('../demos/binary-editor/BookmarksDemo.vue?raw')
    },
    {
      group: '四、逐项解释 Data Inspector',
      title: '19 · LE / BE 改变解读，不改变字节',
      description: '光标在 12 34 上，LE 的 UInt16 为 13330，BE 为 4660。切换字节序只改变多字节整数、浮点及 UTF-16 的解析，不重排或写入原始数据。用于核对网络大端与文件小端；Inspector 从光标开始读取，不按选区整体解码。',
      component: () => import('../demos/binary-editor/EndiannessDemo.vue'),
      code: () => import('../demos/binary-editor/EndiannessDemo.vue?raw')
    },
    {
      group: '四、逐项解释 Data Inspector',
      title: '20 · Binary、Char 与 8–64 位整数',
      description: '同一组 FF 字节可同时解释为 Binary、Char、Int8 / UInt8、Int16 / UInt16、Int32 / UInt32、Int64 / UInt64；有符号值为 -1，无符号值取各位宽最大值。64 位以十进制文本保持精度。点击可用值行可复制；末尾只剩一个字节时，多字节项显示 —，不是补零后的结果。',
      component: () => import('../demos/binary-editor/IntegerInspectorDemo.vue'),
      code: () => import('../demos/binary-editor/IntegerInspectorDemo.vue?raw')
    },
    {
      group: '四、逐项解释 Data Inspector',
      title: '21 · Float32、Float64 与 Unix Time32',
      description: '按钮分别定位 Float32 的 3.5、Float64 的 2.5、Unix Time32 的 2025-01-01 00:00:00 UTC。保持 LE，观察对应解析行。适合核对传感器数值或时间字段；这是按位解释，不是数字文本解析，时间超出 1970–2100 合理区间显示 —。',
      component: () => import('../demos/binary-editor/FloatTimeDemo.vue'),
      code: () => import('../demos/binary-editor/FloatTimeDemo.vue?raw')
    },
    {
      group: '四、逐项解释 Data Inspector',
      title: '22 · UTF-8、UTF-16 与预览长度',
      description: '分别定位 UTF-8 的「你好」和 UTF-16LE 的「AB」，在解析侧栏观察对应文本。ASCII 网格仍是一字节一格，不会合并显示中文。文本预览最多取 24 字节，遇到零终止停止，控制字符显示点；UTF-16 受 LE / BE 影响。适合短字符串辨认，不替代完整编码转换器。',
      component: () => import('../demos/binary-editor/StringInspectorDemo.vue'),
      code: () => import('../demos/binary-editor/StringInspectorDemo.vue?raw')
    },
    {
      group: '五、结构与长数据浏览',
      title: '23 · 外部字段高亮与目录联动',
      description: 'PNG 结构字段用 `highlights` 在 Hex / ASCII 两区着色，悬停显示标签。点击字段按钮调用 `selectRange`，可定位到对应区间，支持六种调色板颜色。适合展示外部解析器的字段目录；这里只接收已解析的范围，不包含 Templates 语言或解析执行器。',
      component: () => import('../demos/binary-editor/HighlightsDemo.vue'),
      code: () => import('../demos/binary-editor/HighlightsDemo.vue?raw')
    },
    {
      group: '五、结构与长数据浏览',
      title: '24 · 小地图热力、书签与快速定位',
      description: '小地图显示字节分布概览、书签位置与当前视窗框。点击下半部或拖动视窗可快速移动，工具条地图按钮可收起。适合在零字节区和高值区之间找结构边界；热力是概览采样，不是精确熵分析或搜索结果列表。',
      component: () => import('../demos/binary-editor/MinimapDemo.vue'),
      code: () => import('../demos/binary-editor/MinimapDemo.vue?raw')
    },
    {
      group: '五、结构与长数据浏览',
      title: '25 · 虚拟滚动与远处标记',
      description: '64 KiB 内存样本在 0x8000 放置 TARGET_MARKER。点击按钮跳到该处，再滚动到末尾：只渲染可见行和缓冲行，而不是整个文件。适合减少长数据 DOM 数量；虚拟滚动不等于后端分页，也不会免除内存样本、全量搜索或快照的内存成本。',
      component: () => import('../demos/binary-editor/VirtualScrollDemo.vue'),
      code: () => import('../demos/binary-editor/VirtualScrollDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '26 · 只读保护与仍可用的操作',
      description: '切换 `readonly` 后，状态栏显示 RO，覆写、粘贴、填充、替换、撤销重做入口隐藏，键盘和双击也不能改字节；选择、复制、搜索、跳转、解析和书签仍可使用。适合证据查看；只读保护原始字节，不禁止宿主更新文档或管理书签元数据。',
      component: () => import('../demos/binary-editor/ReadonlyDemo.vue'),
      code: () => import('../demos/binary-editor/ReadonlyDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '27 · 异步数据源、页缓存与写回责任',
      description: '通过 `source` 的 size / read / write 接入 16 KiB 模拟宿主数据，观察读请求日志；滚动到远处才读取后续页，已加载页复用缓存。取消只读后覆写会调用 write。模拟失败展示宿主反馈，再重建数据源重试；组件不提供自动重试或持久化事务，snapshot 仅为预留接口。',
      component: () => import('../demos/binary-editor/ReadonlyAndSourceDemo.vue'),
      code: () => import('../demos/binary-editor/ReadonlyAndSourceDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '28 · 整份数据的宿主异步校验和',
      description: '传入 `hashProvider` 才出现校验和入口。选择 SHA-256 / 全部数据并计算，下方记录传给宿主的算法、范围和字节数。库内不实现哈希；本节 Web Crypto 仅让 SHA 示例可运行，生产环境应转发到 Rust，MD5 的不可用情况在错误节单独演示。',
      component: () => import('../demos/binary-editor/HashAllDemo.vue'),
      code: () => import('../demos/binary-editor/HashAllDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '29 · 选区校验和与结果失效',
      description: '选择 4–11，再选择「选区」计算，宿主收到 range=4..11、8 B。与全部数据比较，结果不同；更换选区、算法或修改数据后旧结果清空，需要重新计算。适合只校验载荷区；range 包含端点，数据先准备完成再调用宿主，迟到的旧结果不覆盖新状态。',
      component: () => import('../demos/binary-editor/HashSelectionDemo.vue'),
      code: () => import('../demos/binary-editor/HashSelectionDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '30 · 校验和加载、失败与重新计算',
      description: '默认模拟宿主失败，计算后显示明确错误；取消失败开关再计算可恢复成功。选 MD5 则说明浏览器示例不支持、需 Rust 实现。模拟延时期间可看到加载态；这不是库的算法限制，接口接受 MD5 / SHA-1 / SHA-256，具体支持由宿主决定。',
      component: () => import('../demos/binary-editor/HashErrorsDemo.vue'),
      code: () => import('../demos/binary-editor/HashErrorsDemo.vue?raw')
    },
    {
      group: '六、只读与宿主能力接入',
      title: '31 · 后端搜索回调与异步状态',
      description: 'Text 搜索 MARK，模拟宿主异步返回偏移 4 和 24 两处；下方记录查询参数、加载与失败反馈。`searchProvider` 返回 offset / length 列表，不返回整个文件；宿主应搜索与编辑补丁同步后的当前文档。示例固定响应不是真正 Rust 搜索；失败时组件清空结果，详细错误由宿主呈现。',
      component: () => import('../demos/binary-editor/SearchProviderDemo.vue'),
      code: () => import('../demos/binary-editor/SearchProviderDemo.vue?raw')
    },
    {
      group: '七、嵌入业务界面',
      title: '32 · 工具条、侧栏、小地图与填满容器',
      description: '分别控制 `showToolbar`、`showStatusBar`、`showMinimap` 与 `v-model:showInspector`，观察界面留白和侧栏受控状态。编辑器用 `fill` 撑满一个明确高度的父容器；窄容器侧栏自动移到底部，网格独立滚动。适合嵌入详情面板；隐藏工具条不等于只读。',
      component: () => import('../demos/binary-editor/DisplayDemo.vue'),
      code: () => import('../demos/binary-editor/DisplayDemo.vue?raw')
    },
    {
      group: '七、嵌入业务界面',
      title: '33 · 空数据、加载后替换与自定义文案',
      description: '初始为空数组，显示 `emptyText`，网格不渲染且数据操作不可用。点击载入或清空演示宿主替换 `v-model`；空态不是异步加载指示器。用于尚未选择文件的详情页；空文档不能靠键入追加字节，必须由宿主提供实际数据。',
      component: () => import('../demos/binary-editor/EmptyDemo.vue'),
      code: () => import('../demos/binary-editor/EmptyDemo.vue?raw')
    },
    {
      group: '七、嵌入业务界面',
      title: '34 · v-model、补丁事件与快照',
      description: '选择和编辑后分别观察 `select` 与 `change`：补丁含 offset、oldBytes、newBytes 和 edit / undo / redo 来源。`v-model` 接收新的内存快照；按钮演示 `getBytes()` 和宿主更换文档，新文档会重置历史。适合驱动保存按钮、审计日志或同步后端；source 模式未加载完整时同步快照可能为空。',
      component: () => import('../demos/binary-editor/EventsDemo.vue'),
      code: () => import('../demos/binary-editor/EventsDemo.vue?raw')
    },
    {
      group: '八、最后串起一个实际场景',
      title: '35 · 固定长度协议帧的检查与修改',
      description: '前面功能已分别学习后，再串联帧头定位 → BE 长度解析 → 载荷选择 → ASCII 修改 → 撤销复核。这里只用一个 32 B 示例帧，按钮定位三个已知字段，不把所有能力重新塞回工具台。适合固定布局协议排查；这是演示数据，不是协议解析器，也不会自动重算长度或校验字段。',
      component: () => import('../demos/binary-editor/PacketWorkflowDemo.vue'),
      code: () => import('../demos/binary-editor/PacketWorkflowDemo.vue?raw')
    }
  ]
}

export default entry
