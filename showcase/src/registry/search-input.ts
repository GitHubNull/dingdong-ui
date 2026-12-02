import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSearchInput',
  category: '表单',
  route: 'search-input',
  intro: '搜索框：带搜索语义的单行输入。',
  importCode: `import { GSearchInput } from 'dingdong-ui'`,
  examples: [
    {
      title: '防抖搜索与选项',
      description:
        '`modelValue` 绑定输入值，`search` 事件按 `debounce` 防抖触发；`showSettings` 展开正则、大小写与全字匹配选项，`clearable` 支持一键清空。',
      component: () => import('../demos/legacy/GSearchInput.vue'),
      code: () => import('../demos/legacy/GSearchInput.vue?raw')
    }
  ]
}

export default entry
