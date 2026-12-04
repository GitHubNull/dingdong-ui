import type { ShowcaseEntry } from './types'

// 「紧凑度」专题：容器五档（瘦皱/瘦小/健壮/丰满/丰硕）与功能七档（超小…超大），
// 首节保持轻量，后续按域拆分，避免首页预览重复挂载全库。
const entry: ShowcaseEntry = {
  name: '紧凑度',
  category: '专题',
  route: 'density',
  intro: 'density：通过 padding、gap 与必要盒模型几何调整组件紧凑度，普通文字字号不变；容器自动继承、后代可覆盖，未设置时保持旧外观。',
  importCode: `<!-- 容器五档：tight / compact / normal / relaxed / loose -->
<GCard density="compact">
  <GInput />
  <GButton density="xl">局部宽松按钮</GButton>
</GCard>
<!-- 功能 / 图标七档：xxs / xs / sm / md / lg / xl / xxl -->
<GSpinner density="sm" />`,
  examples: [
    {
      title: '容器继承与局部覆盖',
      group: '契约',
      description: '容器五档向内部组件继承；控件可单独覆盖；未设置且无祖先密度时保持旧外观。',
      component: () => import('../../../test/examples/basic/DensityIntro.vue'),
      code: () => import('../../../test/examples/basic/DensityIntro.vue?raw')
    },
    {
      title: '基础控件七档',
      group: '基础',
      description: 'GButton / GInput / GNumberInput / GTextarea / GSelect / GCheckbox / GRadio / GSwitch 与深路径 GButtonGroup。',
      component: () => import('../../../test/examples/basic/BasicControlsDensity.vue'),
      code: () => import('../../../test/examples/basic/BasicControlsDensity.vue?raw')
    },
    {
      title: '表单容器五档',
      group: '表单',
      description: 'GForm / GFormItem / GFieldset / GValidation 的层级继承与校验交互。',
      component: () => import('../../../test/examples/form/FormContainersDensity.vue'),
      code: () => import('../../../test/examples/form/FormContainersDensity.vue?raw')
    },
    {
      title: '表单输入七档',
      group: '表单',
      description: 'GSearchInput / GCodeEditor / GColumnConfigEditor / GInputTags 与深路径 GSimpleColorPicker。',
      component: () => import('../../../test/examples/form/FormInputsDensity.vue'),
      code: () => import('../../../test/examples/form/FormInputsDensity.vue?raw')
    },
    {
      title: '展示容器五档',
      group: '展示',
      description: 'GCard / GPanel / GPanelHeader / GAccordion / GToolbar / GStatusBar / GTimeline，含 bodyPadding=false 与 gap=0 精确优先。',
      component: () => import('../../../test/examples/display/DisplayContainersDensity.vue'),
      code: () => import('../../../test/examples/display/DisplayContainersDensity.vue?raw')
    },
    {
      title: '展示功能组件七档',
      group: '展示',
      description: 'GBadge / GProgress / GAvatar / GEmpty / GSkeleton 的留白与几何厚度。',
      component: () => import('../../../test/examples/display/DisplayWidgetsDensity.vue'),
      code: () => import('../../../test/examples/display/DisplayWidgetsDensity.vue?raw')
    },
    {
      title: '列表与树容器',
      group: '数据',
      description: 'GOrderList / GDataView / GTree / GPickList / GOrganizationChart。',
      component: () => import('../../../test/examples/display/DataViewsDensity.vue'),
      code: () => import('../../../test/examples/display/DataViewsDensity.vue?raw')
    },
    {
      title: 'GTable 真实分页与密度',
      group: '数据',
      description: 'GTable + GPagination：排序后分页、跨页选择、密度 token 作用于单元格与分页器。',
      component: () => import('../../../test/examples/display/DataPaginationDensity.vue'),
      code: () => import('../../../test/examples/display/DataPaginationDensity.vue?raw')
    },
    {
      title: '列密度优先级',
      group: '数据',
      description: 'GColumn > GRow > GColumnGroup > GDataTable 的逐层覆盖，槽内控件同样继承。',
      component: () => import('../../../test/examples/display/DataColumnsDensity.vue'),
      code: () => import('../../../test/examples/display/DataColumnsDensity.vue?raw')
    },
    {
      title: '树表密度',
      group: '数据',
      description: 'GTreeTable 与列结构的五档留白。',
      component: () => import('../../../test/examples/display/TreeTableDensity.vue'),
      code: () => import('../../../test/examples/display/TreeTableDensity.vue?raw')
    },
    {
      title: '虚拟列表有效行高',
      group: '数据',
      description: 'GVirtualList 的有效行盒与动态切档，显式 rowHeight 优先。',
      component: () => import('../../../test/examples/display/VirtualListDensity.vue'),
      code: () => import('../../../test/examples/display/VirtualListDensity.vue?raw')
    },
    {
      title: '虚拟滚动器有效步长',
      group: '数据',
      description: 'GVirtualScroller 的 itemSize 与占位几何。',
      component: () => import('../../../test/examples/display/VirtualScrollerDensity.vue'),
      code: () => import('../../../test/examples/display/VirtualScrollerDensity.vue?raw')
    },
    {
      title: '弹层容器与触发',
      group: '反馈',
      description: 'GModal / GDrawer 之外的 GDropdown / GConfirm / GTooltip / GDropdownItem：Teleport 后仍继承触发上下文。',
      component: () => import('../../../test/examples/feedback/FeedbackOverlaysDensity.vue'),
      code: () => import('../../../test/examples/feedback/FeedbackOverlaysDensity.vue?raw')
    },
    {
      title: '提示与加载七档',
      group: '反馈',
      description: 'GAlert / GMessage / GToast / GLoading / GSpinner 的间距与几何档位。',
      component: () => import('../../../test/examples/feedback/FeedbackStaticsDensity.vue'),
      code: () => import('../../../test/examples/feedback/FeedbackStaticsDensity.vue?raw')
    },
    {
      title: '几何菜单七档',
      group: '反馈',
      description: 'GSpeedDial 按钮盒与项间距、GRadialMenu 环宽与轮毂随档位；不以整体缩放实现密度。',
      component: () => import('../../../test/examples/feedback/FeedbackMenusDensity.vue'),
      code: () => import('../../../test/examples/feedback/FeedbackMenusDensity.vue?raw')
    },
    {
      title: '导航组件',
      group: '导航',
      description: 'GTabs / GTabPanel / GDrawer 五档容器；GBreadcrumb / GPaginator 七档功能组件。',
      component: () => import('../../../test/examples/navigation/NavigationDensity.vue'),
      code: () => import('../../../test/examples/navigation/NavigationDensity.vue?raw')
    },
    {
      title: '布局与 GSpacer',
      group: '布局',
      description: 'GStack / GGrid / GSplitter / GPageLayout / GViewStack / GViewStackItem；GSpacer 五档主轴最小占位。',
      component: () => import('../../../test/examples/layout/LayoutDensity.vue'),
      code: () => import('../../../test/examples/layout/LayoutDensity.vue?raw')
    },
    {
      title: '图标七档',
      group: '图标',
      description: 'DdIcon 纯几何尺寸 12–32px；显式 size 优先于 density。',
      component: () => import('../../../test/examples/icon/DdIconDensity.vue'),
      code: () => import('../../../test/examples/icon/DdIconDensity.vue?raw')
    }
  ]
}

export default entry
