import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTextarea',
  category: '基础',
  route: 'textarea',
  intro: '文本域：多行文本输入，支持字数统计、最大长度与缩放控制。',
  importCode: `import { GTextarea } from 'dingdong-ui'`,
  examples: [
    {
      title: '字数统计',
      description:
        '`maxlength` 限制最大长度；`showCounter` 与 `maxlength` 同时存在时显示字数计数；`rows` 控制初始高度。',
      component: () => import('../demos/basic/TextareaBasic.vue'),
      code: () => import('../demos/basic/TextareaBasic.vue?raw')
    },
    {
      title: '缩放与状态',
      description:
        '`resize` 控制缩放手柄（none / vertical / horizontal / both）；`readonly`、`disabled` 与 `error` 覆盖常见表单状态。',
      component: () => import('../demos/basic/TextareaStates.vue'),
      code: () => import('../demos/basic/TextareaStates.vue?raw')
    }
  ]
}

export default entry
