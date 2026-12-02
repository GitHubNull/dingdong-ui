import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GDataView',
  category: '数据',
  route: 'dataview',
  intro: '数据视图：列表 / 网格布局、分页、排序与加载态的通用数据展示容器。',
  importCode: `import { GDataView } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础列表',
      description: '对齐官方 Basic：列表布局渲染产品卡片（缩略色块、名称、价格、评分与库存徽标）。',
      component: () => import('../demos/dataview/DataViewBasic.vue'),
      code: () => import('../demos/dataview/DataViewBasic.vue?raw')
    },
    {
      title: '分页',
      description: '对齐官方 Pagination：分页器 + 每页条数切换。',
      component: () => import('../demos/dataview/DataViewPagination.vue'),
      code: () => import('../demos/dataview/DataViewPagination.vue?raw')
    },
    {
      title: '排序',
      description: '对齐官方 Sorting：排序下拉（价格 / 名称）驱动数据重排。',
      component: () => import('../demos/dataview/DataViewSorting.vue'),
      code: () => import('../demos/dataview/DataViewSorting.vue?raw')
    },
    {
      title: '布局切换',
      description: '对齐官方 Layout：grid / list 两种布局切换。',
      component: () => import('../demos/dataview/DataViewLayout.vue'),
      code: () => import('../demos/dataview/DataViewLayout.vue?raw')
    },
    {
      title: '加载态',
      description: '对齐官方 Loading：加载遮罩与数据切换。',
      component: () => import('../demos/dataview/DataViewLoading.vue'),
      code: () => import('../demos/dataview/DataViewLoading.vue?raw')
    }
  ]
}

export default entry
