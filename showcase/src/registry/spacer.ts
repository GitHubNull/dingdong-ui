import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSpacer',
  category: '布局',
  route: 'spacer',
  intro: '间距：占位并撑开可用空间的间隔组件。',
  importCode: `import { GSpacer } from 'dingdong-ui'`,
  examples: [
    {
      title: '可调伸缩权重',
      description:
        '`grow` 决定间隔在 flex 父容器中的伸缩权重：0 时不占多余空间，数值越大分到越多剩余空间；横向可把两端内容推向两侧，纵向可把内容推到底部。',
      component: () => import('../demos/legacy/GSpacer.vue'),
      code: () => import('../demos/legacy/GSpacer.vue?raw')
    }
  ]
}

export default entry
