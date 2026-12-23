import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GHttpMessageViewer',
  category: '展示',
  route: 'http-message-viewer',
  intro: 'HTTP 请求/响应报文查看器：语法高亮、JSON/XML 折叠、十六进制与渲染视图、布局切换、搜索与右键编解码。',
  importCode: `import { GHttpMessageViewer } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础用法与自动视图',
      description:
        '成对显示请求/响应，默认标签页布局；视图按内容嗅探自动匹配（JSON/XML→美化、HTML→渲染、二进制→十六进制）。工具条提供发送到、视图选项（行号/软换行/换行符/字号）与导出。',
      component: () => import('../demos/http-message-viewer/BasicDemo.vue'),
      code: () => import('../demos/http-message-viewer/BasicDemo.vue?raw')
    },
    {
      title: '布局切换与拖拽占比',
      description:
        '`layout` 支持 tabs / horizontal / vertical；分栏布局用分隔条拖拽调整占比（默认 50%），标签页布局下可拖拽标签换位或键盘 ←/→ 移动。',
      component: () => import('../demos/http-message-viewer/LayoutDemo.vue'),
      code: () => import('../demos/http-message-viewer/LayoutDemo.vue?raw')
    },
    {
      title: '单面板模式与报文编辑',
      description:
        '`panels="request|response"` 只显示单个面板并占满空间（隐藏布局切换），适合高并发配置等只关心请求编辑的场景。`editable` 开启编辑，Ctrl+Z/Ctrl+Y 撤销重做（默认最多 5 步）。',
      component: () => import('../demos/http-message-viewer/SinglePanelDemo.vue'),
      code: () => import('../demos/http-message-viewer/SinglePanelDemo.vue?raw')
    },
    {
      title: '搜索、右键编解码与路径筛选',
      description:
        '底部搜索栏默认展开，可收起为细条，点击/悬停展开、图钉固定；`shortcut`（默认 ctrl+f）快捷打开，`searchDefaults` 配置默认搜索项。右键报文弹出环形编解码菜单；美化视图选中节点后支持 JSONPath/XPath 筛选。',
      component: () => import('../demos/http-message-viewer/SearchDemo.vue'),
      code: () => import('../demos/http-message-viewer/SearchDemo.vue?raw')
    },
    {
      title: '报文替换与 Header/Body 视图控制',
      description:
        '搜索栏新增替换行：正则替换（$1 捕获组）与关键词替换、大小写/全词开关复用齿轮设置，支持全文或选区范围，以及替换上一个/下一个/当前/全部；替换后直接更新报文并 emit `update:request` / `update:response`。Pretty 非编辑视图工具条支持 Header/Body 整体伸展收缩（默认伸展）、低价值头隐藏与计数（`headerViewOptions.extraNoiseHeaders` 追加去重、`defaultNoiseHeaders` 覆盖）以及 Header 时间本地化与 `dateFormat` 格式配置（只改显示，默认关闭）。',
      component: () => import('../demos/http-message-viewer/ReplaceHeaderDemo.vue'),
      code: () => import('../demos/http-message-viewer/ReplaceHeaderDemo.vue?raw')
    },
    {
      title: 'Ctrl+滚轮缩放字号',
      description:
        '`wheelZoom` 默认开启：按住 Ctrl 在报文区滚轮即可在 12/13/14/16/18px 档位间缩放，与工具条字号菜单同步；双面板各自独立缩放。设为 `false` 可关闭，保留浏览器默认行为。',
      component: () => import('../demos/http-message-viewer/WheelZoomDemo.vue'),
      code: () => import('../demos/http-message-viewer/WheelZoomDemo.vue?raw')
    },
    {
      title: '空态',
      description:
        '无数据时显示空态图标与提示文字，面板占满父容器剩余空间不留白；顶栏状态区显示「未选择请求」。',
      component: () => import('../demos/http-message-viewer/EmptyDemo.vue'),
      code: () => import('../demos/http-message-viewer/EmptyDemo.vue?raw')
    }
  ]
}

export default entry
