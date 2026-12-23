import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTooltip',
  category: '反馈',
  route: 'tooltip',
  intro: '工具提示：支持图标、标题、正文、外观配色、字号与出现/消失/持续时长定制。',
  importCode: `import { GTooltip } from 'dingdong-ui'`,
  examples: [
    {
      title: '方向与自定义内容',
      description:
        '`placement` 支持 top / bottom / left / right 四个方向；`content` 属性或 `content` 插槽提供文案，`width`、`delay`、`arrow`、`disabled` 控制弹层表现。',
      component: () => import('../demos/legacy/GTooltip.vue'),
      code: () => import('../demos/legacy/GTooltip.vue?raw')
    },
    {
      title: '图标标题正文、配色字号与时长控制',
      description:
        '`icon` / `title` / `body`（及同名插槽）组织富内容；`textColor` / `backgroundColor` / `foregroundColor` / `fontSize` 定制外观；`delay` / `hideDelay` 控制出现与消失延迟，`duration` 支持毫秒数自动消失或 `"persistent"` 常驻，`transitionDuration` 控制过渡时长。',
      component: () => import('../demos/legacy/GTooltipRich.vue'),
      code: () => import('../demos/legacy/GTooltipRich.vue?raw')
    }
  ]
}

export default entry
