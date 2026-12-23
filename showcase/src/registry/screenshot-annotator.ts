import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GScreenshotAnnotator',
  category: '展示',
  route: 'screenshot-annotator',
  intro: '通用截图与图片标注器：12 种标注工具（含半透明正片叠底的荧光笔）、全量对象编辑、撤销/重做、矢量图形读写、标尺/参考线/吸附、小地图、平铺水印、另存与复制，支持内嵌与可最大化弹窗两种形态。',
  importCode: `import { GScreenshotAnnotator } from 'dingdong-ui'`,
  examples: [
    {
      title: '图片来源与底图加载',
      group: '基础',
      description:
        '标注器本身不截图，由宿主通过 \`image\` prop 传入底图，支持 dataURL 字符串、图片 URL、Blob/File 与 HTMLCanvasElement 四种来源（本页示例用 Canvas 本地绘制，不依赖网络图片）。\n\n- 默认 \`image\` 为 \`null\`，画布显示空态占位；换图会清空标注历史、参考线并重置视图与缩放。\n- 工具条「打开图片」按钮唤起本地文件选择，也可以直接把图片文件拖进画布替换底图。\n- 底图就绪后派发 \`@ready\`（含原始宽高），加载失败派发 \`@error\`。\n- ref 暴露的 \`loadImage(source)\` 可编程换图，内部以加载令牌防旧图异步覆盖新图。\n- 外部 http(s) 图片地址带 \`crossOrigin="anonymous"\` 加载，零尺寸图与加载失败两条 \`@error\` 路径见下一节「外部 URL 图片与容错」。',
      keywords: ['image', 'loadImage', 'dataURL', 'Blob', 'File', 'HTMLCanvasElement', '打开图片', '拖拽上传', 'ready', '底图', 'base image', '换图重置'],
      component: () => import('../demos/screenshot-annotator/SourcesDemo.vue'),
      code: () => import('../demos/screenshot-annotator/SourcesDemo.vue?raw')
    },
    {
      title: '外部 URL 图片与容错',
      group: '基础',
      description:
        '外部 http(s) 图片地址是第四种来源，与 dataURL 字符串、Blob/File、HTMLCanvasElement 共用同一条 \`loadImage(source)\` 管线，凑齐全部四种来源。\n\n- 非 \`data:\` / \`blob:\` 的地址自动带 \`crossOrigin="anonymous"\`：远端需返回 CORS 头，否则图片加载失败派发 \`@error\`（消息 \`Failed to load image\`）；成功则画布保持未被污染，导出 PNG 不受影响。\n- 加载令牌防旧图覆盖新图：后发起的加载生效，先发出的旧请求结果被丢弃；失败时旧底图原样保留，可继续标注或换图重试。\n- 两条 \`@error\` 路径均可演示：零尺寸图（0×0）解码后抛 \`Image has zero size\`；地址 404 / 网络不可达抛 \`Failed to load image\`，均以 \`@error\` 消息派发。',
      keywords: ['image', 'URL', 'crossOrigin', 'anonymous', 'CORS', 'error', 'ready', '零尺寸', '加载失败', 'external image', '图片链接', '容错'],
      component: () => import('../demos/screenshot-annotator/ExternalUrlDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ExternalUrlDemo.vue?raw')
    },
    {
      title: '视图缩放与导航',
      group: '基础',
      description:
        '工作区支持整图缩放与平移，方便检查大图细节后再标注。\n\n- 缩放档位固定为 \`ZOOM_STEPS\` 11 档 25%–400%（0.25 / 0.33 / 0.5 / 0.67 / 0.75 / 1 / 1.25 / 1.5 / 2 / 3 / 4），± 按钮按档步进，百分比下拉可直达任意档位。\n- \`Ctrl\`/\`Cmd\`+滚轮绕光标位置缩放（preventDefault 阻止浏览器页面缩放），普通滚轮保持工作区滚动。\n- 「适应窗口」按整图 contain 居中且小图不放大超过 100%；「1:1」恢复原始像素；「回到中心」把视口滚到截图正中央。\n- 切换视图与缩放时围绕视口中心或光标锚点保持图像位置，不丢失上下文。\n- 缩放与视图按钮均为纯图标，悬停显示深色中文 tooltip（180ms 延迟、12px 字号）。',
      keywords: ['zoom', '缩放', '平移', '适应窗口', '1:1', '回到中心', 'Ctrl+滚轮', 'ZOOM_STEPS', 'viewport', '视图导航', 'zoomStep'],
      component: () => import('../demos/screenshot-annotator/ViewportDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ViewportDemo.vue?raw')
    },
    {
      title: '方框与圆框',
      group: '标注工具',
      description:
        '拖拽绘制描边方框 / 圆框，用于圈出关键区域（状态码、内网 IP、凭证字段）。\n\n- 默认工具即方框，圆框在工具条相邻位置；默认红色、线宽 2px。\n- 选项栏提供 8 色方角色板（红/橙/黄/绿/蓝/紫/黑/白）加自定义取色器。\n- 线宽 1–20px 滑块步进 1，旁边 px 数值输入框可手动改值并自动夹紧到 1–20。\n- 宽高小于 2px 的框会被丢弃；用「选择」工具点选后显示蓝色虚线选中环与控制点，可移动、缩放或改色。',
      keywords: ['rect', 'ellipse', '方框', '圆框', '椭圆', 'lineWidth', 'color', '框选', '描边', '圈注'],
      component: () => import('../demos/screenshot-annotator/ShapesDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ShapesDemo.vue?raw')
    },
    {
      title: '箭头、直线与正交折线',
      group: '标注工具',
      description:
        '指向与连线工具，适合标注数据流向、因果关系与操作路径。\n\n- 方向三态：无向 / 单向（默认）/ 双向；端头可选三角（默认）/圆/方，纯图标分段按钮悬停显示深色中文 tooltip。\n- 双向时额外显示「起点端头」独立三选一（\`startHead\`），可与终点端头不同；无向时隐藏端头组，单向只显示终点端头。\n- 线型三选一：直线、曲线（二次贝塞尔自动弯向）、折线。\n- 折线与直线一样按住拖到终点一次拖完（无挂起多步状态），自动生成正交两折：横拖 横-竖-横、竖拖 竖-横-竖，拐点取主导轴中点，拐角以 \`arcTo\` 圆角过渡且半径按相邻半段长钳制。\n- 起点终点距离小于 2px 不生成对象。',
      keywords: ['arrow', 'arrowDirection', 'arrowHead', 'startHead', 'lineStyle', '箭头', '直线', '曲线', '折线', 'polyline', '双向箭头', '端头'],
      component: () => import('../demos/screenshot-annotator/ArrowsDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ArrowsDemo.vue?raw')
    },
    {
      title: '画笔与荧光笔',
      group: '标注工具',
      description:
        '手绘圈注与半透明高亮两种自由笔触，互相独立、默认样式互不覆盖。\n\n- 画笔粗细用独立的 \`brushWidth\`（1–40px，默认 3），滑块与数值输入自动夹紧；颜色沿用 8 色通用色板；笔触圆头圆角，采样点距约 1.5px。\n- 荧光笔 6 色荧光色板（黄/绿/粉/蓝/橙/紫）加自定义取色，粗细 4–48px（默认 18）。\n- 荧光笔以 \`globalAlpha=0.45\` + \`multiply\` 正片叠底渲染：底图文字透出、重叠笔画自然加深，画布显示与导出 PNG 完全一致。\n- 两者单击即落一个圆头点；荧光笔是独立的 \`highlighter\` 对象，纳入「选择」工具全量编辑（移动、缩放、选项栏改色改粗细、删除）。',
      keywords: ['brush', 'highlighter', '画笔', '荧光笔', 'brushWidth', '高亮', '手写', '正片叠底', 'multiply', 'marker pen'],
      component: () => import('../demos/screenshot-annotator/BrushDemo.vue'),
      code: () => import('../demos/screenshot-annotator/BrushDemo.vue?raw')
    },
    {
      title: '打码与涂黑',
      group: '标注工具',
      description:
        '遮蔽敏感信息（token、Cookie、手机号）的两种工具，均为按住拖拽框选。\n\n- 打码（马赛克）：按 \`blockSize\` 把区域先缩小采样再放大回贴（关闭平滑实现像素块），默认块大小 12px；滑块与数值输入支持 2–80px 并自动夹紧。\n- 涂黑：纯色黑矩形彻底遮盖，无可调参数。\n- 宽高小于 2px 的区域被丢弃；框选与拖拽过程中同样参与吸附对齐。\n- 之后可用「选择」工具选中马赛克改块大小或移动位置，涂黑块可移动/缩放，全部可撤销。',
      keywords: ['mosaic', 'blackout', '打码', '马赛克', '涂黑', '遮蔽', '脱敏', 'blockSize', '敏感信息', '像素化'],
      component: () => import('../demos/screenshot-annotator/RedactDemo.vue'),
      code: () => import('../demos/screenshot-annotator/RedactDemo.vue?raw')
    },
    {
      title: '文字标注',
      group: '标注工具',
      description:
        '在图上放置说明文字，支持字号、颜色、加粗、对齐与背景。\n\n- 文字工具下单击画布放置，内联编辑器输入内容：纯空白不提交、结尾空白自动去除，支持多行（行高 1.3 倍字号）。\n- 字号默认 18px，输入框限 10–120（写入对象时夹紧 8–120）。\n- 「B」按钮加粗；左/中/右对齐三态图标按钮。\n- 背景色可选「无填充」（默认）或白/黄/蓝预设与自定义色，绘制时文字外扩 4px 底色块。\n- 双击已放置文字重新打开编辑器改文案（任意工具下均可），「选择」工具下双击会先选中再编辑。',
      keywords: ['text', '文字', '文本标注', 'fontSize', 'bold', 'align', 'bgColor', '对齐', '加粗', '双击编辑'],
      component: () => import('../demos/screenshot-annotator/TextDemo.vue'),
      code: () => import('../demos/screenshot-annotator/TextDemo.vue?raw')
    },
    {
      title: '序号标记',
      group: '标注工具',
      description:
        '圆形编号徽标，按操作步骤顺序逐步标注。\n\n- 单击放置，编号自动取现有最大值 + 1（从 1 开始），半径 14px，数字粗体、字号随半径自适应。\n- 8 组高对比配色对（蓝/红/绿/黄/紫/橙/黑/白底）以带数字的圆形徽标预览，点击原子设置底色与字色。\n- 配色对只写入默认样式，仅影响之后放置的序号，已有序号颜色不变。\n- 「选择」工具下双击序号弹出输入框改编号（最小 1，取整）；拖动徽标移动位置；删除若干序号后，新序号仍按剩余最大值递增。',
      keywords: ['counter', '序号', '编号', 'counterBgColor', 'counterColor', '步骤标记', '自动编号', 'badge', 'numbering'],
      component: () => import('../demos/screenshot-annotator/CounterDemo.vue'),
      code: () => import('../demos/screenshot-annotator/CounterDemo.vue?raw')
    },
    {
      title: '橡皮擦与局部放大镜',
      group: '标注工具',
      description:
        '删除误画对象与放大局部细节的两种辅助工具。\n\n- 橡皮擦：点击或拖过任意对象（按各类型命中容差）即整条移除，不做部分擦除；一次按下到抬起之间擦除的所有对象合并为一步撤销历史，中途实时预览删除结果。\n- 局部放大镜：框选源区域后按 \`zoom\` 倍率（1.5 / 2 / 3 / 4，默认 2）从底图取样放大绘制，带边框，颜色与线宽可调。\n- 编辑态放大镜的选中框按可见倍率框计算，拖控制点缩放时回推源区域尺寸。\n- 放大镜是正式标注对象：纳入「选择」编辑并随导出 PNG 保留放大效果。',
      keywords: ['eraser', 'magnifier', '橡皮擦', '放大镜', '局部放大', '删除对象', '放大细节', 'zoom', '擦除'],
      component: () => import('../demos/screenshot-annotator/EraserMagnifierDemo.vue'),
      code: () => import('../demos/screenshot-annotator/EraserMagnifierDemo.vue?raw')
    },
    {
      title: '全量选择与对象编辑',
      group: '对象编辑',
      description:
        '「选择」工具点选任意已放置对象（含荧光笔），保存前随时回到任何对象继续编辑。\n\n- 选中显示蓝色虚线框与白色 9px 控制点：拖动移动；框类对象拖 8 个控制点缩放（最小 2px）；放大镜按可见倍率框回推源区域；画笔/荧光笔等比缩放采样点；文字按主变轴缩放字号（8–120）并保持左上锚点。\n- 箭头/折线显示起终点手柄，拖动改路径，折线按新端点自动重算正交两折；序号只可移动。\n- 选中时选项栏切换为该对象类型属性：修改实时作用且只改该对象、不污染新绘制默认样式；600ms 内对同一对象的连续调整合并为单步撤销。\n- \`Delete\`/\`Backspace\` 删除选中，\`Esc\` 取消选中；双击文字/序号改内容与编号；点空白处或切走工具取消选中；选中框只画在显示画布，不进导出 PNG。',
      keywords: ['select', '选择工具', '选中', '移动', '缩放', '控制点', 'Delete', 'Esc', '双击编辑', '对象编辑', 'selectedShape'],
      component: () => import('../demos/screenshot-annotator/SelectEditDemo.vue'),
      code: () => import('../demos/screenshot-annotator/SelectEditDemo.vue?raw')
    },
    {
      title: '撤销与重做',
      group: '对象编辑',
      description:
        '所有绘制、编辑、擦除、清空、\`setShapes\` 注入都进历史栈，逐步可回退。\n\n- 默认 \`maxHistory\` 为 50 步，超出自动裁剪最旧记录（可传 prop 调整）。\n- 快捷键 \`Ctrl\`/\`Cmd\`+\`Z\` 撤销、加 \`Shift\`（\`Ctrl\`+\`Shift\`+\`Z\`）或 \`Ctrl\`+\`Y\` 重做；输入框聚焦时不拦截按键。\n- 工具条撤销/重做按钮随 \`canUndo\`/\`canRedo\` 自动置灰禁用，tooltip 附带 \`Ctrl\`+\`Z\` / \`Ctrl\`+\`Y\` 快捷键提示；ref 也暴露 \`undo\`/\`redo\` 方法与同名只读计算属性，便于宿主自定义按钮。\n- 工具条垃圾桶按钮一键 \`clearShapes\` 清空全部标注，同样进历史、可撤销恢复。\n- 任何新操作会清空重做分支；橡皮擦一次抬起、选中对象连续调属性均合并为单步。',
      keywords: ['undo', 'redo', '撤销', '重做', 'maxHistory', 'canUndo', 'canRedo', 'clearShapes', '清空', 'Ctrl+Z', 'Ctrl+Y', '历史栈'],
      component: () => import('../demos/screenshot-annotator/HistoryDemo.vue'),
      code: () => import('../demos/screenshot-annotator/HistoryDemo.vue?raw')
    },
    {
      title: '标尺、参考线与吸附对齐',
      group: '视图辅助',
      description:
        '编辑态对齐辅助：标尺 + 可拖拽参考线 + 智能吸附，仅界面层显示、不进导出 PNG。\n\n- 顶部/左侧标尺刻度单位是原图像素，随缩放自动切换主/次刻度并同步滚动，蓝色标记实时指示指针位置与活动参考线。\n- 从左侧竖向标尺向右拖出竖向参考线（定 x），顶部横向标尺向下拖出横向参考线（定 y），方向与拉出标尺一致；画布内松手保留，画布外松手取消。\n- 「选择」工具下可拖动参考线（显示 X/Y 位置 px 提示）；拖回标尺或拖出画布边界出现红色虚线与「松开删除」提示，松手即删；双击直接删除；拖动中按 \`Esc\` 取消（新建的移除、已有的回原位）。\n- 吸附默认开启：绘制、移动、缩放、拖端点时对齐画布四边与水平/垂直中线、其他对象边缘与中线、参考线，阈值 6 屏幕像素按缩放换算；命中显示粉色对齐线与中文标签，松手按吸附后几何提交；工具条开关全局吸附，按住 \`Alt\` 临时禁用。',
      keywords: ['guides', 'ruler', '参考线', '标尺', '吸附', 'snap', '对齐', 'guide', 'Esc', 'smart snap', '吸附阈值'],
      component: () => import('../demos/screenshot-annotator/GuidesSnapDemo.vue'),
      code: () => import('../demos/screenshot-annotator/GuidesSnapDemo.vue?raw')
    },
    {
      title: '小地图导航',
      group: '视图辅助',
      description:
        '右下角悬浮小地图，快速定位大图任意区域。\n\n- 全图缩略（最大 176×148，devicePixelRatio 高清重绘）叠加底图、全部标注（马赛克简化为灰色块）与当前视口框。\n- 点击或按住拖动小地图，主视口即以该点为中心跳转（\`navigateToImagePoint\`）。\n- 视口框实时跟随缩放与滚动：适应窗口时几乎覆盖全图，切 1:1 或放大后框体最明显。\n- 右上角按钮可折叠/展开；小地图仅编辑态可见，不进导出 PNG。',
      keywords: ['minimap', '小地图', '缩略图', 'navigateToImagePoint', '视口框', 'overview', '导航'],
      component: () => import('../demos/screenshot-annotator/MinimapDemo.vue'),
      code: () => import('../demos/screenshot-annotator/MinimapDemo.vue?raw')
    },
    {
      title: '水印面板与密度联动',
      group: '水印与导出',
      description:
        '平铺文字水印：画布实时预览，导出 PNG 同样叠加。\n\n- 工具条水印按钮打开面板：开关、文字、颜色、字号（10–120）、不透明度（2%–100%）、旋转角度（-90°–90°）。\n- 「密度」滑块 1–5（步进 0.5，默认 3）按公式联动平铺间距：\`gapX = clamp(round(200×2^(3-d)), 60, 800)\`、\`gapY = clamp(round(gapX×130/200), 40, 800)\`。\n- 面板保留水平/垂直间距数值微调，手动改间距后滑块按公式反算密度。\n- 水印支持 \`v-model:watermark\` 双向绑定：内置面板修改会派发 \`update:watermark\`，外部改值也会实时合入并触发重绘。\n- \`Esc\` 先取消选中对象，无选中时关闭水印面板。',
      keywords: ['watermark', 'v-model:watermark', 'update:watermark', '水印', '密度', 'density', 'gapX', 'gapY', 'opacity', 'angle', '平铺', 'Esc'],
      component: () => import('../demos/screenshot-annotator/WatermarkDensityDemo.vue'),
      code: () => import('../demos/screenshot-annotator/WatermarkDensityDemo.vue?raw')
    },
    {
      title: '另存、复制与导出设置',
      group: '水印与导出',
      description:
        '把底图 + 标注 + 水印按同一渲染管线合成一张 PNG 另存或复制，所见即所得。\n\n- 「另存为」默认创建 \`a[download]\` 触发浏览器下载（objectURL 优先、dataURL 兜底）；\`filename\` 缺省 \`screenshot.png\`，自动补全 \`.png\` 后缀。\n- 「复制」用 \`navigator.clipboard.write\` + \`ClipboardItem\` 写入系统剪贴板，成功/失败在工具条显示非阻塞徽标约 1.8s。\n- \`pixelRatio\` 控制导出像素倍率（如高清 2x），单边上限 16384px 防内存溢出，超出自动压低倍率。\n- ref 暴露 \`getExportCanvas()\` 返回同一管线合成好的 \`HTMLCanvasElement\`（已应用 \`pixelRatio\` 与上限钳制，无底图时返回 \`null\`），宿主可继续二次加工或直接转 blob 上传。\n- 完成后照常派发 \`@save\`（含 blob/dataUrl/filename）与 \`@copy\`（成功布尔）事件；传 \`services\` 接管后事件仍派发，详见「无工具条嵌入与宿主接管」。',
      keywords: ['saveAs', 'copyToClipboard', 'getExportCanvas', 'pixelRatio', 'filename', 'save', '导出', '另存', '复制', '剪贴板', 'PNG', '16384'],
      component: () => import('../demos/screenshot-annotator/ExportDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ExportDemo.vue?raw')
    },
    {
      title: '编程式图形读写',
      group: '集成',
      description:
        '通过模板 ref 把标注器当成可编程画布：读取、注入、清空矢量标注。\n\n- ref 暴露 \`setShapes\` / \`getShapes\` / \`clearShapes\` / \`undo\` / \`redo\` / \`saveAs\` / \`copyToClipboard\` / \`loadImage\` / \`getExportCanvas\` 与只读 \`canUndo\` / \`canRedo\`。\n- \`setShapes\` 与手动绘制等价：推入历史栈、可撤销重做；\`getShapes\` 返回深拷贝的 \`ScreenshotShape[]\`。\n- 图形坐标基于底图自然像素（本例 1360×800），不受视图缩放/平移影响，可在任意视图状态下注入或读取。\n- \`clearShapes\` 同样可撤销恢复；「追加序号」演示读取-修改-回写的典型闭环。',
      keywords: ['setShapes', 'getShapes', 'clearShapes', 'loadImage', 'getExportCanvas', 'canUndo', 'canRedo', 'ref', '编程式', 'ScreenshotShape', '矢量图形', '注入标注'],
      component: () => import('../demos/screenshot-annotator/ProgrammaticDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ProgrammaticDemo.vue?raw')
    },
    {
      title: '无工具条嵌入与宿主接管',
      group: '集成',
      description:
        '用 \`toolbar="false"\` 隐藏内置工具条，嵌入宿主自己的页头并接管保存/复制链路。\n\n- 关闭工具条后画布、标尺、小地图等编辑能力全部保留，撤销/重做/导出改由 ref 方法驱动。\n- \`v-model:watermark\` 可由宿主外部表单完全驱动（本例自定义工具栏内置水印开关与文字输入）。\n- \`services.saveBlob(blob, filename)\` 接管另存（如对接 Tauri 原生保存对话框）、\`services.copyBlob(blob)\` 接管复制，返回 \`Promise<boolean>\` / \`boolean\` 表示成功与否。\n- 接管后组件仍照常派发 \`@save\` / \`@copy\` 事件；\`saveBlob\` 抛错会被捕获并转为 \`@error\` 派发。',
      keywords: ['toolbar', 'toolbar=false', 'services', 'saveBlob', 'copyBlob', '宿主接管', '无工具条', '嵌入', 'save', 'copy', 'v-model:watermark', 'headless'],
      component: () => import('../demos/screenshot-annotator/ToolbarlessServicesDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ToolbarlessServicesDemo.vue?raw')
    },
    {
      title: '弹窗模式与最大化编辑',
      group: '集成',
      description:
        '标注器本体是纯面板，可直接放进 \`GModal\` 做弹窗标注。\n\n- \`size="xlarge"\` 默认 88rem × 85vh（宽不超过 95vw），配合 \`maximizable\` 一键最大化占满整个窗口。\n- \`persist-maximize\` 让最大化状态跨关闭/重开保留；\`draggable\` / \`resizable\` 支持拖动与调整弹窗尺寸。\n- \`body-class="g-modal__body--flush"\` 去掉正文内边距，再给标注器传 \`fill\` 解除工作区 72vh 最大高度限制、撑满正文工作区。\n- 弹窗内 12 种工具、标尺/参考线、小地图与导出能力与内嵌模式完全一致。',
      keywords: ['GModal', 'modal', '弹窗', 'maximizable', 'persist-maximize', 'fill', 'size', '最大化', 'draggable', 'resizable'],
      component: () => import('../demos/screenshot-annotator/ModalDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ModalDemo.vue?raw')
    }
  ]
}

export default entry
