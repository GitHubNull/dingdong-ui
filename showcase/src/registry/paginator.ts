import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GPaginator',
  category: '导航',
  route: 'paginator',
  intro: '分页器：模板 token 自由编排页码链接、每页条数下拉、跳页与页码报告，与 GPagination 并存。',
  importCode: `import { GPaginator } from 'dingdong-ui'`,
  examples: [
    {
      title: '默认模板',
      description: '对齐 PrimeVue v5 默认：页码链接 + 每页条数下拉（默认不含页码报告）；rowsPerPageOptions 提供选项，翻页抛出 page 事件。',
      component: () => import('../demos/paginator/PaginatorBasic.vue'),
      code: () => import('../demos/paginator/PaginatorBasic.vue?raw')
    },
    {
      title: '自定义模板',
      description: 'template 属性按 token 编排：FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink。',
      component: () => import('../demos/paginator/PaginatorTemplate.vue'),
      code: () => import('../demos/paginator/PaginatorTemplate.vue?raw')
    },
    {
      title: '每页条数与页码报告',
      description: 'rowsPerPageOptions 切换每页条数；currentPageReportTemplate 自定义报告文案，支持 {first}/{last}/{totalRecords}/{currentPage}/{totalPages} 占位符。',
      component: () => import('../demos/paginator/PaginatorReport.vue'),
      code: () => import('../demos/paginator/PaginatorReport.vue?raw')
    },
    {
      title: '图片画廊',
      description: '对齐官方 Images 示例：rows=1 与 page 事件按页切换图片，template 只保留 FirstPageLink / PrevPageLink / CurrentPageReport / NextPageLink / LastPageLink。',
      component: () => import('../demos/paginator/PaginatorImages.vue'),
      code: () => import('../demos/paginator/PaginatorImages.vue?raw')
    }
  ]
}

export default entry
