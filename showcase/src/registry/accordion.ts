import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GAccordion',
  category: '展示',
  route: 'accordion',
  intro: '手风琴：多段内容折叠展开。',
  importCode: `import { GAccordion } from 'dingdong-ui'`,
  examples: [
    {
      title: '多开与手风琴模式',
      description:
        '`items` 定义每段标题与内容，`modelValue` 受控展开项；`accordion` 限制同时只展开一项，`item.disabled` 阻止切换，`content-0` 插槽渲染自定义内容。',
      component: () => import('../demos/legacy/GAccordion.vue'),
      code: () => import('../demos/legacy/GAccordion.vue?raw')
    }
  ]
}

export default entry
