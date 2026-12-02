import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GAlert',
  category: '反馈',
  route: 'alert',
  intro: '提醒条：以内联条幅展示提示信息。',
  importCode: `import { GAlert } from 'dingdong-ui'`,
  examples: [
    {
      title: '类型与关闭',
      description:
        '`type` 提供 success / info / warning / error 四种语义；`title`、`description` 与默认插槽组织内容，`closable` 配合 `v-model` 控制关闭与恢复，`action` 插槽放置操作按钮。',
      component: () => import('../demos/legacy/GAlert.vue'),
      code: () => import('../demos/legacy/GAlert.vue?raw')
    }
  ]
}

export default entry
