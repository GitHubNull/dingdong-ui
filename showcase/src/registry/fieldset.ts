import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GFieldset',
  category: '表单',
  route: 'fieldset',
  intro: '字段组：带标题的表单分组容器。',
  importCode: `import { GFieldset } from 'dingdong-ui'`,
  examples: [
    {
      title: '分组与状态变体',
      description:
        '`legend`、`description`、`help` 组织分组文案；`variant` 切换描边与填充样式，`layout` 控制字段排布，`disabled`、`error`、`required` 覆盖分组状态。',
      component: () => import('../demos/legacy/GFieldset.vue'),
      code: () => import('../demos/legacy/GFieldset.vue?raw')
    }
  ]
}

export default entry
