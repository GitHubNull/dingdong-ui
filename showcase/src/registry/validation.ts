import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GValidation',
  category: '表单',
  route: 'validation',
  intro: '校验展示：表单字段的校验信息提示。',
  importCode: `import { GValidation } from 'dingdong-ui'`,
  examples: [
    {
      title: '实时校验与成功提示',
      description:
        '`rules` 定义必填、长度与自定义校验，`validateTrigger` 决定触发时机；`showSuccess` 展示成功提示，默认插槽提供 `validate` 方法与 `error` 状态。',
      component: () => import('../demos/legacy/GValidation.vue'),
      code: () => import('../demos/legacy/GValidation.vue?raw')
    }
  ]
}

export default entry
