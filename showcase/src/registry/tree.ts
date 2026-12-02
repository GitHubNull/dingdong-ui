import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GTree',
  category: '数据',
  route: 'tree',
  intro: '树组件：单选/多选/复选三态级联、节点过滤、展开控制、键盘导航与拖拽排序。',
  importCode: `import { GTree } from 'dingdong-ui'`,
  examples: [
    // ---------- 基础 ----------
    {
      title: '基础树',
      group: '基础',
      description: '对齐官方 Basic：层级树基础渲染与展开。',
      component: () => import('../demos/tree/TreeBasic.vue'),
      code: () => import('../demos/tree/TreeBasic.vue?raw')
    },
    {
      title: '节点内容',
      group: '基础',
      description: '对齐官方 Content：默认插槽自定义节点（图标 / 标签 / 子节点数徽标），header / footer 插槽。',
      component: () => import('../demos/tree/TreeContent.vue'),
      code: () => import('../demos/tree/TreeContent.vue?raw')
    },
    {
      title: '展开指示器',
      group: '基础',
      description: '对齐官方 Toggle Indicator：nodetoggleicon 插槽自定义展开 / 收起指示器。',
      component: () => import('../demos/tree/TreeToggleIndicator.vue'),
      code: () => import('../demos/tree/TreeToggleIndicator.vue?raw')
    },
    {
      title: '受控展开',
      group: '基础',
      description: '对齐官方 Controlled：expandedKeys 受控，按钮驱动全部展开 / 收起并回显事件。',
      component: () => import('../demos/tree/TreeControlled.vue'),
      code: () => import('../demos/tree/TreeControlled.vue?raw')
    },

    // ---------- 选择 ----------
    {
      title: '单选',
      group: '选择',
      description: '对齐官方 Single：selectionMode="single" 点击节点单选。',
      component: () => import('../demos/tree/TreeSingle.vue'),
      code: () => import('../demos/tree/TreeSingle.vue?raw')
    },
    {
      title: '多选',
      group: '选择',
      description: '对齐官方 Multiple：selectionMode="multiple"，Ctrl / Meta 追加选择。',
      component: () => import('../demos/tree/TreeMultiple.vue'),
      code: () => import('../demos/tree/TreeMultiple.vue?raw')
    },
    {
      title: '复选框',
      group: '选择',
      description: '对齐官方 Checkbox：selectionMode="checkbox" 三态级联选择。',
      component: () => import('../demos/tree/TreeCheckbox.vue'),
      code: () => import('../demos/tree/TreeCheckbox.vue?raw')
    },
    {
      title: '全选',
      group: '选择',
      description: '对齐官方 Select All：外部按钮全选 / 取消全部节点。',
      component: () => import('../demos/tree/TreeSelectAll.vue'),
      code: () => import('../demos/tree/TreeSelectAll.vue?raw')
    },
    {
      title: '键盘导航',
      group: '选择',
      description: '对齐官方 Keyboard：↑/↓/Home/End 移动焦点，→ 展开或进子节点，← 折叠或回父节点，Space/Enter 选择。',
      component: () => import('../demos/tree/TreeKeyboard.vue'),
      code: () => import('../demos/tree/TreeKeyboard.vue?raw')
    },

    // ---------- 交互 ----------
    {
      title: '过滤',
      group: '交互',
      description: '对齐官方 Filter：filter 搜索框按多字段过滤，lenient / strict 模式切换。',
      component: () => import('../demos/tree/TreeFilter.vue'),
      code: () => import('../demos/tree/TreeFilter.vue?raw')
    },

    // ---------- 数据与状态 ----------
    {
      title: '懒加载',
      group: '数据与状态',
      description: '对齐官方 Lazy：node-expand 按需加载子节点，节点 loading 指示。',
      component: () => import('../demos/tree/TreeLazy.vue'),
      code: () => import('../demos/tree/TreeLazy.vue?raw')
    },
    {
      title: '空态',
      group: '数据与状态',
      description: '对齐官方 Empty：value 为空时 #empty 插槽自定义空态。',
      component: () => import('../demos/tree/TreeEmpty.vue'),
      code: () => import('../demos/tree/TreeEmpty.vue?raw')
    },

    // ---------- 加载 ----------
    {
      title: '遮罩加载',
      group: '加载',
      description: '对齐官方 Overlay：loading + 遮罩。',
      component: () => import('../demos/tree/TreeLoadingOverlay.vue'),
      code: () => import('../demos/tree/TreeLoadingOverlay.vue?raw')
    },
    {
      title: '骨架加载',
      group: '加载',
      description: '对齐官方 Skeleton：加载期间骨架占位。',
      component: () => import('../demos/tree/TreeLoadingSkeleton.vue'),
      code: () => import('../demos/tree/TreeLoadingSkeleton.vue?raw')
    },

    // ---------- 拖拽与事件 ----------
    {
      title: '单选拖拽',
      group: '拖拽与事件',
      description: '对齐官方 Single DragDrop：draggableNodes / droppableNodes 节点拖拽排序。',
      component: () => import('../demos/tree/TreeDragDrop.vue'),
      code: () => import('../demos/tree/TreeDragDrop.vue?raw')
    },
    {
      title: '多选拖拽',
      group: '拖拽与事件',
      description: '对齐官方 Multiple DragDrop：多选节点拖拽移动。',
      component: () => import('../demos/tree/TreeDragDropMultiple.vue'),
      code: () => import('../demos/tree/TreeDragDropMultiple.vue?raw')
    },
    {
      title: '事件日志',
      group: '拖拽与事件',
      description: '对齐官方 Events：展开 / 收起 / 选择 / 点击 / 拖拽事件日志。',
      component: () => import('../demos/tree/TreeEvents.vue'),
      code: () => import('../demos/tree/TreeEvents.vue?raw')
    }
  ]
}

export default entry
