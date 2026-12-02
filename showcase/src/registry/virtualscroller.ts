import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GVirtualScroller',
  category: '数据',
  route: 'virtualscroller',
  intro: '虚拟滚动：纵向 / 横向 / 网格布局懒渲染，支持延迟调整、加载态与无限数据。',
  importCode: `import { GVirtualScroller } from 'dingdong-ui'`,
  examples: [
    {
      title: '纵向滚动',
      description: '对齐官方 Vertical：万行产品数据纵向虚拟滚动。',
      component: () => import('../demos/virtualscroller/VirtualScrollerBasic.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerBasic.vue?raw')
    },
    {
      title: '横向滚动',
      description: '对齐官方 Horizontal：横向虚拟滚动。',
      component: () => import('../demos/virtualscroller/VirtualScrollerHorizontal.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerHorizontal.vue?raw')
    },
    {
      title: '网格布局',
      description: '对齐官方 Grid：网格虚拟滚动。',
      component: () => import('../demos/virtualscroller/VirtualScrollerGrid.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerGrid.vue?raw')
    },
    {
      title: '延迟调整',
      description: '对齐官方 Delay：resizeDelay 延迟重新计算可视范围。',
      component: () => import('../demos/virtualscroller/VirtualScrollerDelay.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerDelay.vue?raw')
    },
    {
      title: '加载态',
      description: '对齐官方 Loading：加载遮罩与数据切换。',
      component: () => import('../demos/virtualscroller/VirtualScrollerLoading.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerLoading.vue?raw')
    },
    {
      title: '懒加载',
      description: '对齐官方 Lazy：滚动到底部按批追加数据。',
      component: () => import('../demos/virtualscroller/VirtualScrollerLazy.vue'),
      code: () => import('../demos/virtualscroller/VirtualScrollerLazy.vue?raw')
    }
  ]
}

export default entry
