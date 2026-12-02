import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GEmpty',
  category: '展示',
  route: 'empty',
  intro: '空态：数据为空时的占位提示。',
  importCode: `import { GEmpty } from 'dingdong-ui'`,
  examples: [
    {
      title: '类型切换与操作区',
      description:
        '`type` 切换 default / search / network / permission / error 的语义图标与配色，`size` 三档；`description` 覆盖默认文案，`actions` 插槽放置恢复操作按钮。',
      component: () => import('../demos/legacy/GEmpty.vue'),
      code: () => import('../demos/legacy/GEmpty.vue?raw')
    }
  ]
}

export default entry
