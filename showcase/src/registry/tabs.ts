import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTabs',
  category: '导航',
  route: 'tabs',
  intro: '标签页：顶部标签切换内容区域。',
  importCode: `import { GTabs } from 'dingdong-ui'`,
  examples: [
    {
      title: '受控切换与操作插槽',
      description:
        '`tabs` 定义标签与图标，`modelValue` 绑定激活项（受控组件），切换时触发 `tab-change`；`actions` 插槽在导航条右侧放置操作，`compact` 切换紧凑样式。',
      component: () => import('../demos/legacy/GTabs.vue'),
      code: () => import('../demos/legacy/GTabs.vue?raw')
    }
  ]
}

export default entry
