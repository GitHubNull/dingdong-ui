import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GGrid',
  category: '布局',
  route: 'grid',
  intro: '栅格：按列数与间距排布的网格布局。',
  importCode: `import { GGrid } from 'dingdong-ui'`,
  examples: [
    {
      title: '列数与间距',
      description:
        '`cols` 设置固定列数（1–12）或断点对象；传入 `minItem` 后改用 auto-fit 最小列宽模式并忽略 `cols`；`gap` 统一控制行列间距。',
      component: () => import('../demos/legacy/GGrid.vue'),
      code: () => import('../demos/legacy/GGrid.vue?raw')
    }
  ]
}

export default entry
