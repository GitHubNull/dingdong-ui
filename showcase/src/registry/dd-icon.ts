import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'DdIcon',
  category: '图标',
  route: 'dd-icon',
  intro: '图标：基于注册表的 SVG 图标渲染。',
  importCode: `import { DdIcon } from 'dingdong-ui'`,
  examples: [
    {
      title: '图标注册表浏览',
      description:
        '`name` 从 `DD_ICON_NAMES` 注册表选择图标，`size` 控制宽高，`variant` 切换线性/实心；图标颜色随 `currentColor` 继承，示例支持关键字筛选与选中放大预览。',
      component: () => import('../demos/legacy/DdIcon.vue'),
      code: () => import('../demos/legacy/DdIcon.vue?raw')
    }
  ]
}

export default entry
