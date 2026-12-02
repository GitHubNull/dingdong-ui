import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GModal',
  category: '反馈',
  route: 'modal',
  intro: '模态框：带遮罩的对话框容器。',
  importCode: `import { GModal } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础对话框',
      description:
        '`v-model` 控制显隐；`title` 生成标题，默认插槽为正文，`footer` 插槽放置操作按钮；`maskClosable` 控制点击遮罩是否关闭。',
      component: () => import('../demos/legacy/GModal.vue'),
      code: () => import('../demos/legacy/GModal.vue?raw')
    }
  ]
}

export default entry
