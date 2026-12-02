import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GNumberInput',
  category: '基础',
  route: 'number-input',
  intro: '数字输入：带步进按钮、边界裁剪与精度控制的数字输入框。',
  importCode: `import { GNumberInput } from 'dingdong-ui'`,
  examples: [
    {
      title: '边界、步进与精度',
      description:
        '`min` / `max` 自动裁剪越界值；`step` 控制步进幅度；`precision` 固定小数位数；`change` 在失焦、回车或步进时触发。',
      component: () => import('../demos/basic/NumberInputBasic.vue'),
      code: () => import('../demos/basic/NumberInputBasic.vue?raw')
    },
    {
      title: '变体',
      description:
        '`variant` 支持 default / bordered / filled；`controls` 关闭时隐藏步进按钮；`readonly` 只读但可聚焦。',
      component: () => import('../demos/basic/NumberInputVariants.vue'),
      code: () => import('../demos/basic/NumberInputVariants.vue?raw')
    },
    {
      title: '尺寸与前后缀',
      description:
        '`size` 支持 small / medium / large；`prefix` / `suffix` 插槽可放置单位或货币符号。',
      component: () => import('../demos/basic/NumberInputSizes.vue'),
      code: () => import('../demos/basic/NumberInputSizes.vue?raw')
    }
  ]
}

export default entry
