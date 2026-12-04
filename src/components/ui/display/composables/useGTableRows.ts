import { computed, watchEffect } from 'vue'

export interface GTableRow {
  record: any
  key: string
  sourceIndex: number
  fallback: boolean
}

interface RowProps {
  dataSource: any[]
  rowKey?: string | ((record: any) => string)
  paginationMode?: 'local' | 'remote'
  total?: number
}

/** Resolve identity before sorting/filtering/paging, including the original source index fallback. */
export function useGTableRows(props: RowProps) {
  const sourceRows = computed<GTableRow[]>(() => {
    if (!Array.isArray(props.dataSource)) return []
    return props.dataSource.flatMap((record, sourceIndex) => {
      if (record === null || typeof record !== 'object') return []
      const rawKey = typeof props.rowKey === 'function' ? props.rowKey(record) : record[props.rowKey ?? 'id']
      return [{ record, key: String(rawKey ?? sourceIndex), sourceIndex, fallback: rawKey == null }]
    })
  })
  watchEffect(() => {
    if (props.paginationMode !== 'remote') return
    if (!Number.isFinite(props.total) || props.total! < 0) {
      console.warn('[GTable] remote pagination requires an explicit non-negative total.')
    }
    const rows = sourceRows.value
    if (rows.some(row => row.fallback) || new Set(rows.map(row => row.key)).size !== rows.length) {
      console.warn('[GTable] remote pagination requires unique, stable rowKey values.')
    }
  })
  return sourceRows
}
