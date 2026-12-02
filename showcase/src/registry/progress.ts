import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GProgress',
  category: '展示',
  route: 'progress',
  intro: '进度条：以条形展示进度百分比。',
  importCode: `import { GProgress } from 'dingdong-ui'`,
  examples: [
    {
      title: '进度调节与状态',
      description:
        '`percent` 实时调节进度并自动夹紧 0–100，`status` 切换成功、警告、危险配色，`showInfo` 控制数值显隐；`format` 插槽自定义数值文案，`strokeColor` 自定义进行中的颜色。',
      component: () => import('../demos/legacy/GProgress.vue'),
      code: () => import('../demos/legacy/GProgress.vue?raw')
    }
  ]
}

export default entry
