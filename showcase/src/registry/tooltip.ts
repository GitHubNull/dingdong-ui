import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTooltip',
  category: '反馈',
  route: 'tooltip',
  intro: '工具提示：悬停时显示的文字提示。',
  importCode: `import { GTooltip } from 'dingdong-ui'`,
  examples: [
    {
      title: '方向与自定义内容',
      description:
        '`placement` 支持 top / bottom / left / right 四个方向；`content` 属性或 `content` 插槽提供文案，`width`、`delay`、`arrow`、`disabled` 控制弹层表现。',
      component: () => import('../demos/legacy/GTooltip.vue'),
      code: () => import('../demos/legacy/GTooltip.vue?raw')
    }
  ]
}

export default entry
