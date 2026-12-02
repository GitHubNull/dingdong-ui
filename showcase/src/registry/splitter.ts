import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSplitter',
  category: '布局',
  route: 'splitter',
  intro: '分隔面板：可拖拽调整相邻面板尺寸。',
  importCode: `import { GSplitter } from 'dingdong-ui'`,
  examples: [
    {
      title: '拖拽调整两栏比例',
      description:
        '`layout` 在水平 / 垂直分割间切换；拖动分隔条实时改变两栏比例并触发 `update:split` 与 `resize-end`；`minSize` 限制面板最小像素，`disabled` 禁用拖拽。',
      component: () => import('../demos/legacy/GSplitter.vue'),
      code: () => import('../demos/legacy/GSplitter.vue?raw')
    }
  ]
}

export default entry
