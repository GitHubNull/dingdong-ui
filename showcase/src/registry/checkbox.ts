import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GCheckbox',
  category: '基础',
  route: 'checkbox',
  intro: '复选框：布尔勾选控件，支持语义色变体、尺寸与错误提示。',
  importCode: `import { GCheckbox } from 'dingdong-ui'`,
  examples: [
    {
      title: '多选',
      description: '每个复选框独立 `v-model` 布尔值；默认插槽内容优先于 `label`。',
      component: () => import('../demos/basic/CheckboxBasic.vue'),
      code: () => import('../demos/basic/CheckboxBasic.vue?raw')
    },
    {
      title: '尺寸',
      description: '`size` 支持 small / medium / large。',
      component: () => import('../demos/basic/CheckboxSizes.vue'),
      code: () => import('../demos/basic/CheckboxSizes.vue?raw')
    },
    {
      title: '语义色变体',
      description: '`variant` 提供 default / primary / success / warning / danger 五种勾选色。',
      component: () => import('../demos/basic/CheckboxVariants.vue'),
      code: () => import('../demos/basic/CheckboxVariants.vue?raw')
    },
    {
      title: '禁用与错误',
      description: '`disabled` 覆盖选中 / 未选中两种禁用态；`error` 显示红色错误文案。',
      component: () => import('../demos/basic/CheckboxStates.vue'),
      code: () => import('../demos/basic/CheckboxStates.vue?raw')
    }
  ]
}

export default entry
