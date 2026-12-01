/**
 * GOrganizationChart 内部上下文：根组件组装，OrgChartNode 递归消费。
 */
import type { InjectionKey, Ref, Slots } from 'vue'
import type { OrganizationChartProps, TreeNode } from '../types'

export interface OrgChartApi {
  props: OrganizationChartProps
  slots: Slots
  selection: Ref<Record<string, { checked?: boolean; partialChecked?: boolean }>>
  collapsed: Ref<Record<string, boolean>>
  isSelected: (key: string) => boolean
  isPartialSelected: (key: string) => boolean
  isCollapsed: (key: string) => boolean
  onNodeClick: (node: TreeNode, key: string, event: MouseEvent) => void
  toggleSelection: (node: TreeNode, key: string, event?: Event) => void
  toggleCollapse: (key: string) => void
}

export const G_ORG_CHART_API: InjectionKey<OrgChartApi> = Symbol('g-orgchart-api')
