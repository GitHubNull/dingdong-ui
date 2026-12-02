import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GStack',
  category: '布局',
  route: 'stack',
  intro: '堆叠：纵向排列子元素的布局容器。',
  importCode: `import { GStack } from 'dingdong-ui'`,
  examples: [
    {
      title: '方向与对齐',
      description:
        '`direction` 切换行 / 列排列，`gap` 控制子项间距，`justify` 与 `align` 分别控制主轴分布和交叉轴对齐，`wrap` 在空间不足时换行。',
      component: () => import('../demos/legacy/GStack.vue'),
      code: () => import('../demos/legacy/GStack.vue?raw')
    }
  ]
}

export default entry
