import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GColumnConfigEditor',
  category: '表单',
  route: 'column-config-editor',
  intro: '列配置编辑器：勾选控制表格列的显隐。',
  importCode: `import { GColumnConfigEditor } from 'dingdong-ui'`,
  examples: [
    {
      title: '列的显示与必选',
      description:
        '`columns` 定义列信息，`visibleColumns` 控制可见性，`requiredColumns` 中的列不可隐藏；`toggle` 事件携带列键与原生事件，由父级更新状态。',
      component: () => import('../demos/legacy/GColumnConfigEditor.vue'),
      code: () => import('../demos/legacy/GColumnConfigEditor.vue?raw')
    }
  ]
}

export default entry
