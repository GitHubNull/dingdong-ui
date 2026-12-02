import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSkeleton',
  category: '展示',
  route: 'skeleton',
  intro: '骨架屏：加载占位骨架，支持头像/标题/段落。',
  importCode: `import { GSkeleton } from 'dingdong-ui'`,
  examples: [
    {
      title: '加载骨架与内容切换',
      description:
        '`avatar` / `title` / `paragraph` 组合出不同骨架结构，`animated` 控制扫光动画，`size` 与 `direction` 调整间距和排布；用 `v-if` 在骨架与真实内容之间切换。',
      component: () => import('../demos/legacy/GSkeleton.vue'),
      code: () => import('../demos/legacy/GSkeleton.vue?raw')
    }
  ]
}

export default entry
