import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSwitch',
  category: '基础',
  route: 'switch',
  intro: '开关：布尔状态切换，支持加载、禁用、尺寸与勾选图标。',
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
    }
  ]
}

export default entry
