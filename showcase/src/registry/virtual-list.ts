import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GVirtualList',
  category: '展示',
  route: 'virtual-list',
  intro: '虚拟列表：长列表窗口化渲染。',
  importCode: `import { GVirtualList } from 'dingdong-ui'`,
  examples: [
    {
      title: '窗口化滚动与定位',
      description:
        '`items` + `itemKey` 定义数据，`rowHeight` 固定行高，`height` 设定滚动容器高度；row 插槽按需渲染可视行，并通过实例方法 `scrollToIndex` / `scrollToBottom` 定位。',
      component: () => import('../demos/legacy/GVirtualList.vue'),
      code: () => import('../demos/legacy/GVirtualList.vue?raw')
    }
  ]
}

export default entry
