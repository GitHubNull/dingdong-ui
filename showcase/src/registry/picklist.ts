import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GPickList',
  category: '数据',
  route: 'picklist',
  intro: '选取列表：双栏转移、复选、过滤与自定义模板。',
  importCode: `import { GPickList } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础',
      description: '对齐官方 Basic：双栏转移列表（含全选 / 移动按钮）。',
      component: () => import('../demos/picklist/PickListBasic.vue'),
      code: () => import('../demos/picklist/PickListBasic.vue?raw')
    },
    {
      title: '复选框',
      description: '对齐官方 Checkbox：复选多选后再转移。',
      component: () => import('../demos/picklist/PickListCheckbox.vue'),
      code: () => import('../demos/picklist/PickListCheckbox.vue?raw')
    },
    {
      title: '过滤',
      description: '对齐官方 Filter：双栏各自过滤。',
      component: () => import('../demos/picklist/PickListFilter.vue'),
      code: () => import('../demos/picklist/PickListFilter.vue?raw')
    },
    {
      title: '自定义模板',
      description: '对齐官方 Template：item 插槽渲染头像与职位卡片。',
      component: () => import('../demos/picklist/PickListTemplate.vue'),
      code: () => import('../demos/picklist/PickListTemplate.vue?raw')
    }
  ]
}

export default entry
