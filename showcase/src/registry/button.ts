import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GButton',
  category: '基础',
  route: 'button',
  intro: '按钮：语义色变体与多尺寸组合的交互按钮，支持加载、禁用、图标与纯图标形态。',
  importCode: `import { GButton } from 'dingdong-ui'`,
  examples: [
    {
      title: '变体',
      description:
        '`variant` 提供 primary / secondary / success / warning / danger / info 六种语义色，以及 toolbar / action / icon 三种专用形态。',
      component: () => import('../demos/basic/ButtonVariants.vue'),
      code: () => import('../demos/basic/ButtonVariants.vue?raw')
    },
    {
      title: '尺寸与布局',
      description: '`size` 提供 xs 到 xl 五档尺寸；`layout` 切换图标与文字的横排 / 竖排。',
      component: () => import('../demos/basic/ButtonSizes.vue'),
      code: () => import('../demos/basic/ButtonSizes.vue?raw')
    },
    {
      title: '图标与纯图标',
      description:
        '`icon` 经 resolveFasIcon 解析 FontAwesome 类名或短名；`iconOnly` 变为纯图标按钮（需 `title` 保证可访问名）；`icon` 插槽优先于 `icon` 属性。',
      component: () => import('../demos/basic/ButtonIcons.vue'),
      code: () => import('../demos/basic/ButtonIcons.vue?raw')
    },
    {
      title: '加载与禁用',
      description:
        '`loading` 保留 variant 背景并显示 spinner，`disabled` 使用可读灰阶；两种状态下 click 均不触发。',
      component: () => import('../demos/basic/ButtonStates.vue'),
      code: () => import('../demos/basic/ButtonStates.vue?raw')
    }
  ]
}

export default entry
