import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GModeDial',
  category: '反馈',
  route: 'mode-dial',
  intro: '模式拨盘：仿相机模式转盘的圆形菜单，扇区沿圆周排布，默认点击选择，可选转盘旋转对准固定指示标。',
  importCode: `import { GModeDial } from 'dingdong-ui'`,
  examples: [
    {
      title: '点击选择',
      description:
        '`items` 沿圆周均布为扇区按钮，直接点击选中（v-model 回传 key）；`disabled` 可禁用单项或整个拨盘；中心按钮输出 `center-click`，可用 `centerLabel` 或 `center` 插槽定制。',
      component: () => import('../demos/feedback/ModeDialBasic.vue'),
      code: () => import('../demos/feedback/ModeDialBasic.vue?raw')
    },
    {
      title: '转盘旋转',
      description:
        '`rotatable` 开启拟物转盘：拖拽盘面、滚轮或 ← → 键旋转，目标项对准顶部固定指示标后松开即选中；禁用扇区自动跳过；中心按钮用于确认。',
      component: () => import('../demos/feedback/ModeDialRotatable.vue'),
      code: () => import('../demos/feedback/ModeDialRotatable.vue?raw')
    }
  ]
}

export default entry
