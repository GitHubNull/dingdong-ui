import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSpinner',
  category: '反馈',
  route: 'spinner',
  intro: '加载指示器：旋转的加载图标。',
  importCode: `import { GSpinner } from 'dingdong-ui'`,
  examples: [
    {
      title: '四种指示器',
      description:
        '`type` 支持 circle / dots / bars / pulse；`size`、`color`、`bgColor` 定制外观，`speed` 控制动画速度。',
      component: () => import('../demos/legacy/GSpinner.vue'),
      code: () => import('../demos/legacy/GSpinner.vue?raw')
    }
  ]
}

export default entry
