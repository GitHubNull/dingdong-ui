import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GScreenshotAnnotator',
  category: '展示',
  route: 'screenshot-annotator',
  intro: '通用截图与图片标注器：12 种标注工具（含半透明正片叠底的荧光笔；图标工具条 + 深色 tooltip、滑块线宽、箭头分段图标、序号配色对）、撤销/重做、矢量图形读写、平铺水印、另存与复制，支持内嵌与可最大化弹窗两种形态。',
  importCode: `import { GScreenshotAnnotator } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础用法与标注工具',
      description:
        '通过 `:image` 传入本地 Canvas 绘制的示例底图（支持 string dataURL、Blob 或 HTMLCanvasElement）。工具栏包含选择编辑、方框、圆框、箭头/直线、画笔、荧光笔、打码、涂黑、文字、序号、橡皮擦、放大镜 12 种工具及打开本地图片、水印面板（含密度滑块）、缩放步进/适应窗口/1:1/回到中心、吸附开关、撤销重做、另存为 PNG 与复制到剪贴板；画布带顶部/左侧标尺、可拖拽/删除的参考线、对齐参考线与吸附标签、右下角可折叠小地图；「选择」工具可点选任意对象移动、缩放、改属性、删除与双击编辑内容。',
      component: () => import('../demos/screenshot-annotator/BasicDemo.vue'),
      code: () => import('../demos/screenshot-annotator/BasicDemo.vue?raw')
    },
    {
      title: '编程式图形读写与无工具条嵌入',
      description:
        '模板 ref 暴露 `setShapes` / `getShapes` / `clearShapes` / `undo` / `redo` / `saveAs` / `copyToClipboard` 等方法；`setShapes` 同样写入历史栈可撤销。设置 `:toolbar="false"` 可隐藏内置工具栏，嵌入宿主自己的自定义页头与 `v-model:watermark` 控制。',
      component: () => import('../demos/screenshot-annotator/ProgrammaticDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ProgrammaticDemo.vue?raw')
    },
    {
      title: '水印配置与宿主服务接管',
      description:
        '外部表单通过 `v-model:watermark` 实时驱动水印文字、颜色、字号、透明度、角度与平铺间距；传入 `services`（`saveBlob` / `copyBlob`）可接管文件保存（如对接 Tauri 原生保存对话框）与剪贴板复制（返回 Promise<boolean>），同时组件仍会派发 `save` / `copy` 事件。内置「水印」面板修改水印时也会同步触发 `update:watermark`。',
      component: () => import('../demos/screenshot-annotator/WatermarkServicesDemo.vue'),
      code: () => import('../demos/screenshot-annotator/WatermarkServicesDemo.vue?raw')
    },
    {
      title: '弹窗模式与最大化编辑',
      description:
        '标注器本体保持纯面板，可直接放进 GModal：设置 `size="xlarge"`（默认 88rem × 85vh）、`maximizable`、`persist-maximize`、`draggable`、`resizable` 与 `body-class="g-modal__body--flush"`，并给标注器传 `fill` 撑满正文工作区；最大化后占满整个窗口且关闭重开保持最大化。',
      component: () => import('../demos/screenshot-annotator/ModalDemo.vue'),
      code: () => import('../demos/screenshot-annotator/ModalDemo.vue?raw')
    }
  ]
}

export default entry
