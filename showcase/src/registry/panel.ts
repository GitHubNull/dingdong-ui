import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GPanel',
  category: '展示',
  route: 'panel',
  intro: '面板：可折叠的内容面板容器。',
  importCode: `import { GPanel } from 'dingdong-ui'`,
  examples: [
    {
      title: '折叠与自定义标题',
      description:
        '`collapsible` 开启点击标题栏折叠，`defaultCollapsed` 控制初始状态；`header` / `actions` 插槽定制标题与操作区，`toggle` 事件回传折叠结果。',
      component: () => import('../demos/legacy/GPanel.vue'),
      code: () => import('../demos/legacy/GPanel.vue?raw')
    }
  ]
}

export default entry
