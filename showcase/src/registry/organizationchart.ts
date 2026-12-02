import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GOrganizationChart',
  category: '数据',
  route: 'organizationchart',
  intro: '组织架构图：层级节点卡片、可折叠分支、受控折叠与单选 / 多选 / 复选。',
  importCode: `import { GOrganizationChart } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础组织图',
      description: '对齐官方 Basic：组织层级树基础渲染。',
      component: () => import('../demos/organizationchart/OrgChartBasic.vue'),
      code: () => import('../demos/organizationchart/OrgChartBasic.vue?raw')
    },
    {
      title: '可折叠',
      description: '对齐官方 Collapsible：节点分支可折叠 / 展开。',
      component: () => import('../demos/organizationchart/OrgChartCollapsible.vue'),
      code: () => import('../demos/organizationchart/OrgChartCollapsible.vue?raw')
    },
    {
      title: '受控折叠',
      description: '对齐官方 Controlled：collapsedKeys 受控 + 全部展开 / 收起按钮。',
      component: () => import('../demos/organizationchart/OrgChartControlled.vue'),
      code: () => import('../demos/organizationchart/OrgChartControlled.vue?raw')
    },
    {
      title: '自定义节点',
      description: '对齐官方 Content：节点插槽渲染头像、职位与部门徽标卡片。',
      component: () => import('../demos/organizationchart/OrgChartContent.vue'),
      code: () => import('../demos/organizationchart/OrgChartContent.vue?raw')
    },
    {
      title: '单选',
      description: '对齐官方 Single：selectionMode="single" 节点单选。',
      component: () => import('../demos/organizationchart/OrgChartSingle.vue'),
      code: () => import('../demos/organizationchart/OrgChartSingle.vue?raw')
    },
    {
      title: '多选',
      description: '对齐官方 Multiple：selectionMode="multiple" 节点多选。',
      component: () => import('../demos/organizationchart/OrgChartMultiple.vue'),
      code: () => import('../demos/organizationchart/OrgChartMultiple.vue?raw')
    },
    {
      title: '复选框',
      description: '对齐官方 Checkbox：selectionMode="checkbox" 复选节点。',
      component: () => import('../demos/organizationchart/OrgChartCheckbox.vue'),
      code: () => import('../demos/organizationchart/OrgChartCheckbox.vue?raw')
    }
  ]
}

export default entry
