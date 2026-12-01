// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { escapeCsvValue, exportableColumns, toCSV } from '@/components/ui/display/dataTableExport'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('dataTableExport', () => {
  it('escapeCsvValue 转义分隔符/引号/换行', () => {
    expect(escapeCsvValue('plain', ',')).toBe('plain')
    expect(escapeCsvValue('a,b', ',')).toBe('"a,b"')
    expect(escapeCsvValue('say "hi"', ',')).toBe('"say ""hi"""')
    expect(escapeCsvValue('line\nbreak', ',')).toBe('"line\nbreak"')
    expect(escapeCsvValue(null, ',')).toBe('')
    expect(escapeCsvValue(0, ',')).toBe('0')
  })

  it('exportableColumns 排除 exportable=false 与无字段列', () => {
    const columns = [
      { field: 'a', header: 'A' },
      { field: 'b', exportable: false },
      { header: 'no field' },
      { columnKey: 'c' }
    ]
    expect(exportableColumns(columns).map(c => c.field ?? c.columnKey)).toEqual(['a', 'c'])
  })

  it('toCSV 生成表头与数据行，支持 exportHeader/exportFunction/自定义分隔符', () => {
    const csv = toCSV({
      columns: [
        { field: 'name', header: 'Name' },
        { field: 'price', exportHeader: 'Price(USD)' },
        { field: 'secret', exportable: false }
      ],
      rows: [
        { name: 'A, Inc', price: 10, secret: 'x' },
        { name: 'B', price: 20, secret: 'y' }
      ]
    })
    expect(csv).toBe('Name,Price(USD)\r\n"A, Inc",10\r\nB,20')

    const custom = toCSV({
      columns: [
        { field: 'name', header: 'Name' },
        { field: 'price', header: 'Price' }
      ],
      rows: [{ name: 'x', price: 1 }],
      csvSeparator: ';'
    })
    expect(custom).toBe('Name;Price\r\nx;1')

    const viaFunction = toCSV({
      columns: [{ field: 'name' }],
      rows: [{ name: 'ignored' }],
      exportFunction: ({ field }) => `fn-${field}`
    })
    expect(viaFunction).toBe('name\r\nfn-name')
  })

  it('toCSV 存在 exportFooter 时追加页脚行', () => {
    const csv = toCSV({
      columns: [
        { field: 'name', header: 'Name' },
        { field: 'price', exportFooter: 'Total: 30' }
      ],
      rows: [{ name: 'A', price: 30 }]
    })
    expect(csv.split('\r\n')).toEqual(['Name,price', 'A,30', ',Total: 30'])
  })

  it('toCSV 无可用列返回空串', () => {
    expect(toCSV({ columns: [], rows: [{ a: 1 }] })).toBe('')
  })
})
