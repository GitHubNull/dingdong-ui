import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GSpeedDial',
  category: '导航',
  route: 'speeddial',
  intro: '快速拨号：线性 / 圆弧方向展开、过渡延迟、自定义模板、提示与遮罩。',
  importCode: `import { GSpeedDial } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础',
      description: '对齐官方 Basic：默认向上展开动作列表。',
      component: () => import('../demos/speeddial/SpeedDialBasic.vue'),
      code: () => import('../demos/speeddial/SpeedDialBasic.vue?raw')
    },
    {
      title: '线性',
      description: '对齐官方 Linear：direction="up" 线性排列。',
      component: () => import('../demos/speeddial/SpeedDialLinear.vue'),
      code: () => import('../demos/speeddial/SpeedDialLinear.vue?raw')
    },
    {
      title: '圆形',
      description: '对齐官方 Circle：全圆 360° 展开。',
      component: () => import('../demos/speeddial/SpeedDialCircle.vue'),
      code: () => import('../demos/speeddial/SpeedDialCircle.vue?raw')
    },
    {
      title: '半圆',
      description: '对齐官方 Semi-Circle：半圆展开。',
      component: () => import('../demos/speeddial/SpeedDialSemiCircle.vue'),
      code: () => import('../demos/speeddial/SpeedDialSemiCircle.vue?raw')
    },
    {
      title: '四分之一圆',
      description: '对齐官方 Quarter-Circle：四分之一圆展开。',
      component: () => import('../demos/speeddial/SpeedDialQuarterCircle.vue'),
      code: () => import('../demos/speeddial/SpeedDialQuarterCircle.vue?raw')
    },
    {
      title: '过渡延迟',
      description: '对齐官方 Transition Delay：逐项延迟出现的交互动效演示。',
      component: () => import('../demos/speeddial/SpeedDialTransitionDelay.vue'),
      code: () => import('../demos/speeddial/SpeedDialTransitionDelay.vue?raw')
    },
    {
      title: '自定义模板',
      description: '对齐官方 Template：icon 插槽自定义动作项。',
      component: () => import('../demos/speeddial/SpeedDialTemplate.vue'),
      code: () => import('../demos/speeddial/SpeedDialTemplate.vue?raw')
    },
    {
      title: '工具提示',
      description: '对齐官方 Tooltip：动作项显示 tooltip。',
      component: () => import('../demos/speeddial/SpeedDialTooltip.vue'),
      code: () => import('../demos/speeddial/SpeedDialTooltip.vue?raw')
    },
    {
      title: '遮罩',
      description: '对齐官方 Mask：展开时显示背景遮罩。',
      component: () => import('../demos/speeddial/SpeedDialMask.vue'),
      code: () => import('../demos/speeddial/SpeedDialMask.vue?raw')
    }
  ]
}

export default entry
