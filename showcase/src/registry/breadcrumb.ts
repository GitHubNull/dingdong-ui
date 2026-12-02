import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GBreadcrumb',
  category: '导航',
  route: 'breadcrumb',
  intro: '面包屑：展示页面层级路径。',
  importCode: `import { GBreadcrumb } from 'dingdong-ui'`,
  examples: [
    {
      title: '层级路径与自定义分隔符',
      description:
        '`items` 描述层级且 `icon` 支持 dd-* 名称，点击非末项触发 `click` 并可回退路径；`size` 控制字号，`separator` 插槽自定义分隔符，`linkComponent="a"` 避免强依赖 vue-router。',
      component: () => import('../demos/legacy/GBreadcrumb.vue'),
      code: () => import('../demos/legacy/GBreadcrumb.vue?raw')
    }
  ]
}

export default entry
