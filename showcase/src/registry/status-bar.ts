import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GStatusBar',
  category: '展示',
  route: 'status-bar',
  intro: '状态栏：左右分区展示状态信息。',
  importCode: `import { GStatusBar } from 'dingdong-ui'`,
  examples: [
    {
      title: '状态分区与背景',
      description:
        '`left` / `center` / `right` 插槽分区展示状态，`background` 提供六种语义配色，`variant` 切换高度；连接状态与同步次数由按钮实时驱动。',
      component: () => import('../demos/legacy/GStatusBar.vue'),
      code: () => import('../demos/legacy/GStatusBar.vue?raw')
    }
  ]
}

export default entry
