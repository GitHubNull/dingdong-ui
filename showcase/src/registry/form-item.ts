import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GFormItem',
  category: '表单',
  route: 'form-item',
  intro: '表单项：标签、说明与控件对齐的表单项容器。',
  importCode: `import { GFormItem } from 'dingdong-ui'`,
  examples: [
    {
      title: '标签与校验反馈',
      description:
        '`label`、`required`、`help` 与 `error` 控制标签和反馈；`labelPosition`、`labelWidth` 决定标签布局，默认插槽提供 `validate` 等作用域参数。',
      component: () => import('../demos/legacy/GFormItem.vue'),
      code: () => import('../demos/legacy/GFormItem.vue?raw')
    }
  ]
}

export default entry
