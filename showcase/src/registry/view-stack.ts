import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GViewStack',
  category: '布局',
  route: 'view-stack',
  intro: '视图栈：多视图切换与缓存容器。',
  importCode: `import { GViewStack } from 'dingdong-ui'`,
  examples: [
    {
      title: '视图切换与状态保留',
      description:
        '`modelValue` 与 `GViewStackItem` 的 `name` 匹配决定显示哪个视图；非激活视图隐藏但保持挂载，切换后状态不丢；`lazy` 为 true 时未访问过的视图首次进入前不挂载。',
      component: () => import('../demos/legacy/GViewStack.vue'),
      code: () => import('../demos/legacy/GViewStack.vue?raw')
    }
  ]
}

export default entry
