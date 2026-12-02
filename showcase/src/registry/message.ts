import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GMessage',
  category: '反馈',
  route: 'message',
  intro: '消息：紧凑的信息展示组件。',
  importCode: `import { GMessage } from 'dingdong-ui'`,
  examples: [
    {
      title: '命令式消息',
      description:
        '通过组件 ref 调用 `success`、`info`、`warning`、`error` 等方法；`duration` 控制自动关闭时长，`maxCount` 限制同屏数量，`clear` 清空全部消息。',
      component: () => import('../demos/legacy/GMessage.vue'),
      code: () => import('../demos/legacy/GMessage.vue?raw')
    }
  ]
}

export default entry
