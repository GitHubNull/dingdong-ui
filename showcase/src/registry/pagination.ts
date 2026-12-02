import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GPagination',
  category: '导航',
  route: 'pagination',
  intro: '分页：页码导航控件。',
  importCode: `import { GPagination } from 'dingdong-ui'`,
  examples: [
    {
      title: '翻页、条数与快速跳转',
      description:
        '`current` / `pageSize` 双向绑定，`total` 决定总页数，`pageBufferSize` 控制当前页两侧页码数量；`showSizeChanger`、`showQuickJumper`、`showTotal`、`showPrevNext`、`simple`、`disabled` 与 `size` 组合不同形态，`total` 插槽可自定义统计文案。',
      component: () => import('../demos/legacy/GPagination.vue'),
      code: () => import('../demos/legacy/GPagination.vue?raw')
    }
  ]
}

export default entry
