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
    },
    {
      title: '行号与不可打印字符',
      description:
        '`showLineNumbers` 显示行号（软换行锚定逻辑首行）；`showInvisible` 将空格·、Tab→、行尾↵、不换行空格° 显形；`tabSize` 控制 Tab 记号对齐。两者可叠加，复制内容不受记号影响。',
      component: () => import('../demos/basic/TextareaMirror.vue'),
      code: () => import('../demos/basic/TextareaMirror.vue?raw')
    }
  ]
}

export default entry
