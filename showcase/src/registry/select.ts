import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSelect',
  category: '基础',
  route: 'select',
  intro: '下拉选择：从选项集合中选值，支持尺寸、禁用与错误状态。',
  importCode: `import { GSelect } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础与占位',
      description:
        '`options` 接收 `{ label, value }` 数组；`v-model` 绑定选中值；`placeholder` 渲染为禁用空值项；无 `label` 时建议提供 `ariaLabel`。',
      component: () => import('../demos/basic/SelectBasic.vue'),
      code: () => import('../demos/basic/SelectBasic.vue?raw')
    },
    {
      title: '尺寸',
      description: '`size` 支持 small / medium / large；选项可单独 `disabled`。',
      component: () => import('../demos/basic/SelectSizes.vue'),
      code: () => import('../demos/basic/SelectSizes.vue?raw')
    },
    {
      title: '状态',
      description: '`error` 传入错误文案时显示红色描边与消息；`disabled` 禁用整个下拉。',
      component: () => import('../demos/basic/SelectStates.vue'),
      code: () => import('../demos/basic/SelectStates.vue?raw')
    }
  ]
}

export default entry
