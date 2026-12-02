import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GDrawer',
  category: '导航',
  route: 'drawer',
  intro: '抽屉：从屏幕边缘滑出的覆盖面板。',
  importCode: `import { GDrawer } from 'dingdong-ui'`,
  examples: [
    {
      title: '四向滑出与生命周期',
      description:
        '`modelValue` 控制显隐，`placement` 选择滑出方向，`width` / `height` 设置尺寸；`mask`、`maskClosable`、`keyboard`、`closable` 可调，`open` / `close` / `afterOpen` / `afterClose` 事件追踪生命周期，`footer` 插槽放置操作。',
      component: () => import('../demos/legacy/GDrawer.vue'),
      code: () => import('../demos/legacy/GDrawer.vue?raw')
    }
  ]
}

export default entry
