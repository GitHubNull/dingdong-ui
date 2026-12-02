import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GForm',
  category: '表单',
  route: 'form',
  intro: '表单容器：组织表单字段与提交动作。',
  importCode: `import { GForm } from 'dingdong-ui'`,
  examples: [
    {
      title: '校验与提交',
      description:
        '`model` 绑定表单数据，`rules` 声明必填与格式规则；提交校验通过时触发 `submit`，失败时触发 `validation-error`。',
      component: () => import('../demos/legacy/GForm.vue'),
      code: () => import('../demos/legacy/GForm.vue?raw')
    }
  ]
}

export default entry
