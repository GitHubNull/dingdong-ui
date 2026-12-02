import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GCard',
  category: '展示',
  route: 'card',
  intro: '卡片：标题、内容与操作区的内容容器。',
  importCode: `import { GCard } from 'dingdong-ui'`,
  examples: [
    {
      title: '标题插槽与外观',
      description:
        '`title` 生成默认标题，`header` / `extra` / `footer` 插槽组织标题、操作区与页脚；`shadow`、`bordered`、`hoverable` 可在演示中实时切换。',
      component: () => import('../demos/legacy/GCard.vue'),
      code: () => import('../demos/legacy/GCard.vue?raw')
    }
  ]
}

export default entry
