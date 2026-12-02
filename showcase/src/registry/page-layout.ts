import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GPageLayout',
  category: '布局',
  route: 'page-layout',
  intro: '页面布局：页头、内容与页脚的页面骨架。',
  importCode: `import { GPageLayout } from 'dingdong-ui'`,
  examples: [
    {
      title: '页头、侧栏与页脚骨架',
      description:
        '`header` / `aside` / 默认 / `footer` 四个插槽组织页面结构；`asideWidth` 控制侧栏宽度，`asidePosition` 切换侧栏左右位置，`stackBelow` 指定断点及以下自动堆叠。',
      component: () => import('../demos/legacy/GPageLayout.vue'),
      code: () => import('../demos/legacy/GPageLayout.vue?raw')
    }
  ]
}

export default entry
