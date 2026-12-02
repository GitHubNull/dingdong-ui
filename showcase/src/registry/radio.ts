import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GRadio',
  category: '基础',
  route: 'radio',
  intro: '单选框：同组互斥选项选择，支持语义色变体、尺寸与错误提示。',
  importCode: `import { GRadio } from 'dingdong-ui'`,
  examples: [
    {
      title: '分组',
      description:
        '同组单选框共享 `v-model` 与 `name`；`value` 标记每个选项的取值；纵向与横向排布均可。',
      component: () => import('../demos/basic/RadioBasic.vue'),
      code: () => import('../demos/basic/RadioBasic.vue?raw')
    },
    {
      title: '尺寸',
      description: '`size` 支持 small / medium / large。',
      component: () => import('../demos/basic/RadioSizes.vue'),
      code: () => import('../demos/basic/RadioSizes.vue?raw')
    },
    {
      title: '语义色变体',
      description: '`variant` 提供 default / primary / success / warning / danger 五种选中色。',
      component: () => import('../demos/basic/RadioVariants.vue'),
      code: () => import('../demos/basic/RadioVariants.vue?raw')
    },
    {
      title: '禁用与错误',
      description: '`disabled` 覆盖选中 / 未选中两种禁用态；`error` 显示红色错误文案。',
      component: () => import('../demos/basic/RadioStates.vue'),
      code: () => import('../demos/basic/RadioStates.vue?raw')
    }
  ]
}

export default entry
