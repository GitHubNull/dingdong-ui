import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GRadialMenu',
  category: '反馈',
  route: 'radial-menu',
  intro: '环形菜单：以圆周布局展示快捷操作。',
  importCode: `import { GRadialMenu } from 'dingdong-ui'`,
  examples: [
    {
      title: '两级环形菜单',
      description:
        '`items` 定义各环扇区，带 `children` 的项会展开下一环；在触发区右键或调用 `open()` 打开，`select` 事件回传完整路径，`ring-change` 回传可见环数。',
      component: () => import('../demos/legacy/GRadialMenu.vue'),
      code: () => import('../demos/legacy/GRadialMenu.vue?raw')
    }
  ]
}

export default entry
