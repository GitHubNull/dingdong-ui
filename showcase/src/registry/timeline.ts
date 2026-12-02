import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTimeline',
  category: '数据',
  route: 'timeline',
  intro: '时间线：纵向 / 横向布局、对齐方式、自定义模板与交互式事件流。',
  importCode: `import { GTimeline } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础时间线',
      description: '对齐官方 Basic：事件流基础渲染（时间、标题、描述）。',
      component: () => import('../demos/timeline/TimelineBasic.vue'),
      code: () => import('../demos/timeline/TimelineBasic.vue?raw')
    },
    {
      title: '对齐方式',
      description: '对齐官方 Alignment：左右对齐布局。',
      component: () => import('../demos/timeline/TimelineAlignment.vue'),
      code: () => import('../demos/timeline/TimelineAlignment.vue?raw')
    },
    {
      title: '左右交替',
      description: '对齐官方 Opposite：opposite 模板渲染在分隔线另一侧（如日期），content 渲染事件正文。',
      component: () => import('../demos/timeline/TimelineOpposite.vue'),
      code: () => import('../demos/timeline/TimelineOpposite.vue?raw')
    },
    {
      title: '横向时间线',
      description: '对齐官方 Horizontal：layout="horizontal" 横向渲染。',
      component: () => import('../demos/timeline/TimelineHorizontal.vue'),
      code: () => import('../demos/timeline/TimelineHorizontal.vue?raw')
    },
    {
      title: '自定义模板',
      description: '对齐官方 Custom：content / opposite / marker 插槽自定义。',
      component: () => import('../demos/timeline/TimelineCustom.vue'),
      code: () => import('../demos/timeline/TimelineCustom.vue?raw')
    },
    {
      title: '交互式',
      description: '对齐官方 Interactive：点击事件项展开详情并高亮标记。',
      component: () => import('../demos/timeline/TimelineInteractive.vue'),
      code: () => import('../demos/timeline/TimelineInteractive.vue?raw')
    },
    {
      title: '活动记录',
      description: '对齐官方 Activity：团队活动流（头像色块 + 操作 + 相对时间）。',
      component: () => import('../demos/timeline/TimelineActivityFeed.vue'),
      code: () => import('../demos/timeline/TimelineActivityFeed.vue?raw')
    }
  ]
}

export default entry
