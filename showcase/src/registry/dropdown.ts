import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GDropdown',
  category: '反馈',
  route: 'dropdown',
  intro: '下拉菜单：触发器展开的操作菜单。',
  importCode: `import { GDropdown } from 'dingdong-ui'`,
  examples: [
    {
      title: '点击与悬停菜单',
      description:
        '`trigger` 切换 click / hover 触发，`placement` 控制弹出方位，`visible-change` 回传展开状态；`GDropdownItem` 支持 `icon`、`shortcut`、`divided` 与 `danger`。',
      component: () => import('../demos/legacy/GDropdown.vue'),
      code: () => import('../demos/legacy/GDropdown.vue?raw')
    }
  ]
}

export default entry
