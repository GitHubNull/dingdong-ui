/**
 * GColumn 注册协议：GDataTable / GTreeTable 通过 provide/inject 收集列定义。
 * GColumn 不渲染自有 DOM，仅登记 props 与 slots；表格按注册顺序渲染表头/表体/表尾。
 * GColumnGroup > GRow > GColumn 定义多级表头/表尾单元格；组外 GColumn 是表体列。
 */
import { shallowRef, ref, type InjectionKey, type Ref, type ShallowRef, type Slots } from 'vue'
import type { ColumnGroupType, ColumnProps } from '../types'

export interface GColumnInstance {
  uid: number
  /** 列重排用的可变顺序，初始等于注册顺序 */
  order: number
  props: Readonly<ColumnProps>
  slots: Slots
  groupUid?: number
  rowUid?: number
}

export interface GColumnGroupInstance {
  uid: number
  type: ColumnGroupType
  slots: Slots
}

export interface GColumnRowInstance {
  uid: number
  groupUid: number
  order: number
}

export interface GColumnRegistry {
  instances: ShallowRef<GColumnInstance[]>
  groups: ShallowRef<GColumnGroupInstance[]>
  rows: ShallowRef<GColumnRowInstance[]>
  revision: Ref<number>
  registerColumn(props: Readonly<ColumnProps>, slots: Slots, groupUid?: number, rowUid?: number): GColumnInstance
  unregisterColumn(uid: number): void
  registerGroup(type: ColumnGroupType, slots: Slots): GColumnGroupInstance
  unregisterGroup(uid: number): void
  registerRow(groupUid: number): GColumnRowInstance
  unregisterRow(uid: number): void
  /** 列重排：把 fromUid 移动到 toUid 的位置 */
  reorder(fromUid: number, toUid: number): void
}

export const G_COLUMN_REGISTRY: InjectionKey<GColumnRegistry> = Symbol('g-column-registry')
export const G_COLUMN_GROUP: InjectionKey<number> = Symbol('g-column-group')
export const G_COLUMN_ROW: InjectionKey<number> = Symbol('g-column-row')

/**
 * ColumnProps 中类型为 boolean 的字段。
 * 模板里裸写属性（<GColumn sortable frozen>）会被编译成空字符串（falsy），
 * 与「显式 :sortable="false"」无法区分，注册时按 HTML 布尔属性惯例把 '' 归一为 true；
 * 未传入的键保持 undefined，保留三态语义。
 */
export const G_COLUMN_BOOLEAN_PROPS: ReadonlySet<string> = new Set([
  'sortable',
  'showFilterMenu',
  'showFilterOperator',
  'showClearButton',
  'showApplyButton',
  'showFilterMatchModes',
  'showAddButton',
  'excludeGlobalFilter',
  'expander',
  'rowReorder',
  'reorderableColumn',
  'rowEditor',
  'frozen',
  'exportable',
  'hidden'
])

/** 用 Proxy 包一层做归一，保持底层 attrs 的响应式追踪：
 * 1. 模板裸写布尔属性编译出的 '' → true；
 * 2. GColumn 未声明 props，attrs 键保留模板原样（kebab-case），读取时按 camelCase 回退解析。 */
export function normalizeColumnProps(props: Readonly<ColumnProps>): Readonly<ColumnProps> {
  return new Proxy(props as Record<string, unknown>, {
    get(target, key, receiver) {
      let value = Reflect.get(target, key, receiver)
      if (value === undefined && typeof key === 'string' && /[A-Z]/.test(key)) {
        value = Reflect.get(target, key.replace(/\B([A-Z])/g, '-$1').toLowerCase(), receiver)
      }
      return value === '' && typeof key === 'string' && G_COLUMN_BOOLEAN_PROPS.has(key) ? true : value
    }
  }) as Readonly<ColumnProps>
}

export function createColumnRegistry(): GColumnRegistry {
  const instances = shallowRef<GColumnInstance[]>([])
  const groups = shallowRef<GColumnGroupInstance[]>([])
  const rows = shallowRef<GColumnRowInstance[]>([])
  const revision = ref(0)
  let uidSeed = 0

  const bump = () => {
    revision.value += 1
  }

  return {
    instances,
    groups,
    rows,
    revision,
    registerColumn(props, slots, groupUid, rowUid) {
      const instance: GColumnInstance = { uid: ++uidSeed, order: uidSeed, props, slots, groupUid, rowUid }
      instances.value = [...instances.value, instance]
      bump()
      return instance
    },
    unregisterColumn(uid) {
      instances.value = instances.value.filter(instance => instance.uid !== uid)
      bump()
    },
    registerGroup(type, slots) {
      const instance: GColumnGroupInstance = { uid: ++uidSeed, type, slots }
      groups.value = [...groups.value, instance]
      bump()
      return instance
    },
    unregisterGroup(uid) {
      groups.value = groups.value.filter(instance => instance.uid !== uid)
      bump()
    },
    registerRow(groupUid) {
      const instance: GColumnRowInstance = { uid: ++uidSeed, groupUid, order: uidSeed }
      rows.value = [...rows.value, instance]
      bump()
      return instance
    },
    unregisterRow(uid) {
      rows.value = rows.value.filter(instance => instance.uid !== uid)
      bump()
    },
    reorder(fromUid, toUid) {
      const list = [...instances.value]
      const fromIndex = list.findIndex(instance => instance.uid === fromUid)
      const toIndex = list.findIndex(instance => instance.uid === toUid)
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return
      const [moved] = list.splice(fromIndex, 1)
      list.splice(toIndex, 0, moved)
      list.forEach((instance, index) => {
        instance.order = index
      })
      instances.value = list
      bump()
    }
  }
}

/** 按 order 排序后的表体列（组外且未隐藏） */
export function visibleColumns(instances: GColumnInstance[]): GColumnInstance[] {
  return [...instances]
    .filter(instance => instance.groupUid === undefined && !instance.props.hidden)
    .sort((a, b) => a.order - b.order)
}

/** 组内某行的单元格列 */
export function rowCells(instances: GColumnInstance[], rowUid: number): GColumnInstance[] {
  return instances.filter(instance => instance.rowUid === rowUid).sort((a, b) => a.order - b.order)
}

/** 组内行（按注册顺序） */
export function groupRows(rows: GColumnRowInstance[], groupUid: number): GColumnRowInstance[] {
  return rows.filter(row => row.groupUid === groupUid).sort((a, b) => a.order - b.order)
}
