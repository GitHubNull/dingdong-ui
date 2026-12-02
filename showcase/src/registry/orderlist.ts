import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GOrderList',
  category: '数据',
  route: 'orderlist',
  intro: '排序列表：拖拽重排、复选、过滤与自定义模板。',
  importCode: `import { GOrderList } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础',
      description: '对齐官方 Basic：列表拖拽上下移动重排。',
      component: () => import('../demos/orderlist/OrderListBasic.vue'),
      code: () => import('../demos/orderlist/OrderListBasic.vue?raw')
    },
    {
      title: '复选框',
      description: '对齐官方 Checkbox：复选后再拖拽重排。',
      component: () => import('../demos/orderlist/OrderListCheckbox.vue'),
      code: () => import('../demos/orderlist/OrderListCheckbox.vue?raw')
    },
    {
      title: '过滤',
      description: '对齐官方 Filter：列表过滤后重排。',
      component: () => import('../demos/orderlist/OrderListFilter.vue'),
      code: () => import('../demos/orderlist/OrderListFilter.vue?raw')
    },
    {
      title: '自定义模板',
      description: '对齐官方 Template：item 插槽渲染产品卡片。',
      component: () => import('../demos/orderlist/OrderListTemplate.vue'),
      code: () => import('../demos/orderlist/OrderListTemplate.vue?raw')
    }
  ]
}

export default entry
