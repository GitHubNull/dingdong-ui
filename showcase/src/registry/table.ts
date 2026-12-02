import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTable',
  category: '展示',
  route: 'table',
  intro: '轻量表格：按行/列渲染数据与自定义内容。',
  importCode: `import { GTable } from 'dingdong-ui'`,
  examples: [
    {
      title: '列定义与自定义单元格',
      description:
        '`columns` / `dataSource` 渲染数据，`rowSelection` 与 `showRowNumber` 开启行选择与行号，`cell-<key>` 插槽自定义单元格；表头点击排序，操作按钮可增删行。',
      component: () => import('../demos/legacy/GTable.vue'),
      code: () => import('../demos/legacy/GTable.vue?raw')
    }
  ]
}

export default entry
