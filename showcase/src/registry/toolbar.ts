import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GToolbar',
  category: '展示',
  route: 'toolbar',
  intro: '工具条：操作按钮与内容的水平分组。',
  importCode: `import { GToolbar } from 'dingdong-ui'`,
  examples: [
    {
      title: '分区布局与变体',
      description:
        '`left` / `center` / `right` 插槽分区摆放操作、筛选与计数，`variant` 与 `background` 切换尺寸和配色，`shadow` 控制投影；按钮会真实增删条目。',
      component: () => import('../demos/legacy/GToolbar.vue'),
      code: () => import('../demos/legacy/GToolbar.vue?raw')
    }
  ]
}

export default entry
