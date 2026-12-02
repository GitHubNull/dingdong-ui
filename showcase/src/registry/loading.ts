import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GLoading',
  category: '反馈',
  route: 'loading',
  intro: '加载态：覆盖内容区的加载指示。',
  importCode: `import { GLoading } from 'dingdong-ui'`,
  examples: [
    {
      title: '遮罩与内联加载',
      description:
        '`v-model` 控制显示，`overlay` 切换全屏遮罩或内联加载，`spinnerType`、`spinnerSize`、`spinnerColor` 与 `text` 定制指示器内容。',
      component: () => import('../demos/legacy/GLoading.vue'),
      code: () => import('../demos/legacy/GLoading.vue?raw')
    }
  ]
}

export default entry
