import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GBadge',
  category: '展示',
  route: 'badge',
  intro: '徽标：数字或文字状态标记。',
  importCode: `import { GBadge } from 'dingdong-ui'`,
  examples: [
    {
      title: '语义变体与尺寸',
      description:
        '`variant` 覆盖默认、主要、成功、警告、危险等语义色，以及 HTTP 方法与状态标记；`size` 支持 small / sm / md / lg。默认插槽承载数字或文字，动态计数演示徽标内容随状态更新。',
      component: () => import('../demos/legacy/GBadge.vue'),
      code: () => import('../demos/legacy/GBadge.vue?raw')
    }
  ]
}

export default entry
