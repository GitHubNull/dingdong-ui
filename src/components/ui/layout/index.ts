/**
 * 布局UI组件包
 * 
 * 包含用于页面和组件布局的组件，这些组件通常：
 * - 提供灵活的空间分割和组织
 * - 支持响应式和自适应布局
 * - 增强界面的结构化和可用性
 * - 适用于复杂的页面布局需求
 */

// 分割布局组件
export { default as GSplitter } from './GSplitter.vue'

// 流式、网格与页面骨架布局
export { default as GStack } from './GStack.vue'
export { default as GGrid } from './GGrid.vue'
export { default as GPageLayout } from './GPageLayout.vue'

// 多视图叠放与占位
export { default as GViewStack } from './GViewStack.vue'
export { default as GViewStackItem } from './GViewStackItem.vue'
export { default as GSpacer } from './GSpacer.vue'

// 导出相关类型
export type {
  LayoutGap,
  StackDirection,
  StackAlign,
  StackJustify,
  StackProps,
  BreakpointCols,
  GridBreakpoint,
  GridAlign,
  GridProps,
  PageAsidePosition,
  PageStackBelow,
  PageLayoutProps,
  ViewStackProps,
  ViewStackItemProps,
  SpacerProps
} from '../types'

// 这个包专注于：
// ✅ 空间分割和调整
// ✅ 响应式布局支持
// ✅ 灵活的尺寸控制
// ✅ 用户界面组织