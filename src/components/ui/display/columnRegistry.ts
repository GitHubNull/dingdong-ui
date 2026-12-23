/**
 * GColumn 注册协议：GDataTable / GTreeTable 通过 provide/inject 收集列定义。
 * GColumn 不渲染自有 DOM，仅登记 props 与 slots；表格按注册顺序渲染表头/表体/表尾。
 * GColumnGroup > GRow > GColumn 定义多级表头/表尾单元格；组外 GColumn 是表体列。
 */
import { shallowReactive, shallowRef, ref, watchEffect, type ComputedRef, type InjectionKey, type Ref, type ShallowRef, type Slots } from 'vue'
import type { ColumnGroupType, ColumnProps } from '../types'
import type { ControlDensity } from '../types/density'
import { densityTokensOf, densityVariables } from '../densityTokens'

type ColumnDensity = ComputedRef<ControlDensity | undefined>

/** 每个实际单元格设置局部变量；精确的列样式由调用方排在此样式之后。 */
export function densityCellStyle(level: ControlDensity | undefined) {
  const tokens = densityTokensOf(level, 'container')
  return {
    ...densityVariables('g-table-cell', tokens),
    ...densityVariables('g-table-control', densityTokensOf(level, 'control')),
    ...(tokens ? { padding: `${tokens.py}px ${tokens.px}px` } : {})
  }
}

export function columnDensityStyle(column: GColumnInstance) {
  return densityCellStyle(column.density?.value)
}

export interface GColumnInstance {
  uid: number
  /** 列重排用的可变顺序，初始等于注册顺序 */
  order: number
  props: Readonly<ColumnProps>
  slots: Slots
  density?: ColumnDensity
  groupUid?: number
  rowUid?: number
}

export interface GColumnGroupInstance {
  uid: number
  type: ColumnGroupType
  slots: Slots
  density?: ColumnDensity
}

export interface GColumnRowInstance {
  density?: ColumnDensity
  uid: number
  groupUid: number
  order: number
}

export interface GColumnRegistry {
  instances: ShallowRef<GColumnInstance[]>
  groups: ShallowRef<GColumnGroupInstance[]>
  rows: ShallowRef<GColumnRowInstance[]>
  revision: Ref<number>
  registerColumn(props: Readonly<ColumnProps>, slots: Slots, groupUid?: number, rowUid?: number, density?: ColumnDensity): GColumnInstance
  unregisterColumn(uid: number): void
  registerGroup(type: ColumnGroupType | (() => ColumnGroupType), slots: Slots, density?: ColumnDensity): GColumnGroupInstance
  unregisterGroup(uid: number): void
  registerRow(groupUid: number, density?: ColumnDensity): GColumnRowInstance
  unregisterRow(uid: number): void
  /** 列重排：把 fromUid 移到 toUid 之前/之后（缺省 before） */
  reorder(fromUid: number, toUid: number, position?: 'before' | 'after'): void
  /** 整块列重排：把 fromUids 整块（保持当前相对顺序）移到 toUid 之前/之后 */
  reorderMany(fromUids: number[], toUid: number, position?: 'before' | 'after'): void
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

function valueEquals(a: unknown, b: unknown, depth = 0): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (depth >= 6) return false
  const aArray = Array.isArray(a)
  if (aArray !== Array.isArray(b)) return false
  if (aArray) {
    const left = a as unknown[]
    const right = b as unknown[]
    return left.length === right.length && left.every((item, index) => valueEquals(item, right[index], depth + 1))
  }
  const leftKeys = Object.keys(a as Record<string, unknown>)
  const rightKeys = Object.keys(b as Record<string, unknown>)
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      key =>
        Object.prototype.hasOwnProperty.call(b, key) &&
        valueEquals((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], depth + 1)
    )
  )
}

/**
 * 列属性稳定层：动态 :style / :class 等内联对象每次渲染都是新引用。
 * 表格渲染会追踪这些属性、重渲染槽内容又会生成新对象，若直接注册原始 attrs，
 * 两者会互相触发形成无限刷新（Vue: Maximum recursive updates exceeded）。
 * 这里用浅响应式副本吸收「语义相等」的更新，仅在内容真正变化时才触发下游。
 */
export function stabilizeColumnAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
  const stable = shallowReactive<Record<string, unknown>>({ ...attrs })
  watchEffect(() => {
    for (const key of Object.keys(attrs)) {
      if (!valueEquals(stable[key], attrs[key])) stable[key] = attrs[key]
    }
    for (const key of Object.keys(stable)) {
      if (!(key in attrs)) delete stable[key]
    }
  })
  return stable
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
    registerColumn(props, slots, groupUid, rowUid, density) {
      const instance: GColumnInstance = { uid: ++uidSeed, order: uidSeed, props, slots, groupUid, rowUid, density }
      instances.value = [...instances.value, instance]
      bump()
      return instance
    },
    unregisterColumn(uid) {
      instances.value = instances.value.filter(instance => instance.uid !== uid)
      bump()
    },
    registerGroup(type, slots, density) {
      const instance: GColumnGroupInstance = {
        uid: ++uidSeed, get type() { return typeof type === 'function' ? type() : type }, slots, density
      }
      groups.value = [...groups.value, instance]
      bump()
      return instance
    },
    unregisterGroup(uid) {
      groups.value = groups.value.filter(instance => instance.uid !== uid)
      bump()
    },
    registerRow(groupUid, density) {
      const instance: GColumnRowInstance = { uid: ++uidSeed, groupUid, order: uidSeed, density }
      rows.value = [...rows.value, instance]
      bump()
      return instance
    },
    unregisterRow(uid) {
      rows.value = rows.value.filter(instance => instance.uid !== uid)
      bump()
    },
    reorder(fromUid, toUid, position = 'before') {
      const list = [...instances.value]
      const fromIndex = list.findIndex(instance => instance.uid === fromUid)
      const toIndex = list.findIndex(instance => instance.uid === toUid)
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return
      const [moved] = list.splice(fromIndex, 1)
      const targetIndex = list.findIndex(instance => instance.uid === toUid)
      list.splice(position === 'after' ? targetIndex + 1 : targetIndex, 0, moved)
      list.forEach((instance, index) => {
        instance.order = index
      })
      instances.value = list
      bump()
    },
    reorderMany(fromUids, toUid, position = 'before') {
      const list = [...instances.value]
      const fromSet = new Set(fromUids)
      const block = list.filter(instance => fromSet.has(instance.uid))
      if (!block.length || fromSet.has(toUid) || !list.some(instance => instance.uid === toUid)) return
      const remaining = list.filter(instance => !fromSet.has(instance.uid))
      const targetIndex = remaining.findIndex(instance => instance.uid === toUid)
      remaining.splice(position === 'after' ? targetIndex + 1 : targetIndex, 0, ...block)
      remaining.forEach((instance, index) => {
        instance.order = index
      })
      instances.value = remaining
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
