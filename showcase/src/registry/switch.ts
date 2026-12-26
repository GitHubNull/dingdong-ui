import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSwitch',
  category: '基础',
  route: 'switch',
  intro: '开关：布尔状态切换，支持加载、禁用、尺寸、勾选图标、双侧状态文字/图标、竖排布局、滑块形状与分状态配色。',
  importCode: `import { GSwitch } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础与插槽',
      description: '`modelValue` 为必填布尔值；默认插槽渲染右侧标签文案，可随状态动态变化。',
      component: () => import('../demos/basic/SwitchBasic.vue'),
      code: () => import('../demos/basic/SwitchBasic.vue?raw')
    },
    {
      title: '尺寸',
      description: '`size` 支持 small / medium / large。',
      component: () => import('../demos/basic/SwitchSizes.vue'),
      code: () => import('../demos/basic/SwitchSizes.vue?raw')
    },
    {
      title: '加载与禁用',
      description: '`loading` 禁用交互并在滑块内显示 spinner；`disabled` 覆盖开启 / 关闭两种禁用态。',
      component: () => import('../demos/basic/SwitchStates.vue'),
      code: () => import('../demos/basic/SwitchStates.vue?raw')
    },
    {
      title: '滑块图标',
      description: '`checkedIcon` / `uncheckedIcon` 接受 FontAwesome 类名，在滑块内显示勾选或锁定图标。',
      component: () => import('../demos/basic/SwitchIcons.vue'),
      code: () => import('../demos/basic/SwitchIcons.vue?raw')
    },
    {
      title: '双侧状态文字与图标',
      description: '`activeText` / `inactiveText` 在开关左（开）右（关）两侧显示状态文案；`activeIcon` / `inactiveIcon` 可将某一侧换成图标，同侧图标优先于文字。点击任意一侧直接切到对应状态，当前状态一侧高亮。',
      keywords: ['activeText', 'inactiveText', 'activeIcon', 'inactiveIcon', '状态文字', '状态图标', '两侧文字', '开 关', 'on off'],
      component: () => import('../demos/basic/SwitchSides.vue'),
      code: () => import('../demos/basic/SwitchSides.vue?raw')
    },
    {
      title: '竖排布局',
      description: '`orientation="vertical"` 让滑轨整体竖直、圆点上下滑动，状态文字/图标分列上（开）下（关），同样支持点击切换与默认插槽标签。',
      keywords: ['orientation', 'vertical', '竖排', '垂直', '上下布局', '纵向'],
      component: () => import('../demos/basic/SwitchVertical.vue'),
      code: () => import('../demos/basic/SwitchVertical.vue?raw')
    },
    {
      title: '滑块形状与图标滑块',
      description: '`thumbShape="square"` 把滑块底盘从圆形改为方形；`checkedThumbColor` / `uncheckedThumbColor` 给底盘分状态配色；`checkedThumbIcon` / `uncheckedThumbIcon` 让整个滑块变成图标（无底盘，随状态切换，横竖排均沿轨道滑动），此模式优先于圆点内嵌图标，且 thumb 颜色在图标模式下染图标。',
      keywords: ['thumbShape', 'square', 'checkedThumbIcon', 'uncheckedThumbIcon', 'checkedThumbColor', 'uncheckedThumbColor', '方形', '图标滑块', '滑块颜色'],
      component: () => import('../demos/basic/SwitchThumb.vue'),
      code: () => import('../demos/basic/SwitchThumb.vue?raw')
    },
    {
      title: '分状态配色',
      description: '轨道（`checkedColor` / `uncheckedColor`）、滑块底盘（`checkedThumbColor` / `uncheckedThumbColor`）、两侧文字或图标（`activeColor` / `inactiveColor`）都可分状态独立配色，均为内联色、生产构建可用；侧色配置后恒定生效，不再随当前态灰化。',
      keywords: ['checkedColor', 'uncheckedColor', 'activeColor', 'inactiveColor', '颜色', '配色', '自定义颜色'],
      component: () => import('../demos/basic/SwitchColors.vue'),
      code: () => import('../demos/basic/SwitchColors.vue?raw')
    }
  ]
}

export default entry
