import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GCodeEditor',
  category: '表单',
  route: 'code-editor',
  intro: '代码编辑器：带行号与等宽字体的轻量代码输入。',
  importCode: `import { GCodeEditor } from 'dingdong-ui'`,
  examples: [
    {
      title: '行号与主题切换',
      description:
        '`modelValue` 绑定代码文本，`showLineNumbers` 显示行号，`theme` 切换深浅色，`tabSize` 控制 Tab 插入的空格数，`readonly` 切换只读编辑。',
      component: () => import('../demos/legacy/GCodeEditor.vue'),
      code: () => import('../demos/legacy/GCodeEditor.vue?raw')
    }
  ]
}

export default entry
