import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GConfirm',
  category: '反馈',
  route: 'confirm',
  intro: '确认框：需要用户确认的对话框封装。',
  importCode: `import { GConfirm } from 'dingdong-ui'`,
  examples: [
    {
      title: '确认与异步确认',
      description:
        '`v-model` 控制显隐，`type`、`confirmButtonType` 决定语义；`beforeConfirm` 返回 Promise 时确认按钮显示加载状态，`confirm` / `cancel` 事件回传结果。',
      component: () => import('../demos/legacy/GConfirm.vue'),
      code: () => import('../demos/legacy/GConfirm.vue?raw')
    }
  ]
}

export default entry
