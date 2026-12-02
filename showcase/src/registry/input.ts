import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GInput',
  category: '基础',
  route: 'input',
  intro: '输入框：单行文本输入，内置标签、前后缀图标、清除按钮与错误提示。',
  importCode: `import { GInput } from 'dingdong-ui'`,
  examples: [
    {
      title: '标签与清除',
      description: '`label` 生成与输入框关联的标签；`clearable` 在值非空时显示清除按钮，清空后自动聚焦。',
      component: () => import('../demos/basic/InputBasic.vue'),
      code: () => import('../demos/basic/InputBasic.vue?raw')
    },
    {
      title: '图标与输入类型',
      description:
        '`prefixIcon` / `suffixIcon` 接受 FontAwesome 类名；`type` 支持 password、email、number、tel、url、search；number 类型可用 `min` / `max` 约束。',
      component: () => import('../demos/basic/InputIcons.vue'),
      code: () => import('../demos/basic/InputIcons.vue?raw')
    },
    {
      title: '尺寸',
      description: '`size` 支持 sm / md / lg 三档，可与 `disabled`、`readonly` 组合。',
      component: () => import('../demos/basic/InputSizes.vue'),
      code: () => import('../demos/basic/InputSizes.vue?raw')
    },
    {
      title: '校验与状态',
      description: '`error` 传入错误文案时显示红色描边与消息；`disabled` 不可交互，`readonly` 只读但可聚焦复制。',
      component: () => import('../demos/basic/InputStates.vue'),
      code: () => import('../demos/basic/InputStates.vue?raw')
    }
  ]
}

export default entry
