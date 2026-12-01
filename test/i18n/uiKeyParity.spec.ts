// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import zhCN from '@/i18n/messages/zh-CN/ui.json'
import enUS from '@/i18n/messages/en-US/ui.json'

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') return [prefix]
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key)
  )
}

function flattenWithParams(value: unknown, prefix = ''): Record<string, string[]> {
  if (value === null || typeof value !== 'object') {
    const params = [...String(value).matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    return { [prefix]: params }
  }
  return Object.assign(
    {},
    ...Object.entries(value as Record<string, unknown>).map(([key, child]) =>
      flattenWithParams(child, prefix ? `${prefix}.${key}` : key)
    )
  )
}

describe('i18n ui 键位一致性', () => {
  const zhKeys = flattenKeys(zhCN).sort()
  const enKeys = flattenKeys(enUS).sort()

  it('zh-CN 与 en-US 键集合完全一致', () => {
    const missingInEn = zhKeys.filter(key => !enKeys.includes(key))
    const missingInZh = enKeys.filter(key => !zhKeys.includes(key))
    expect(missingInEn).toEqual([])
    expect(missingInZh).toEqual([])
  })

  it('同名键的插值参数一致', () => {
    const zhParams = flattenWithParams(zhCN)
    const enParams = flattenWithParams(enUS)
    for (const key of zhKeys) {
      expect(enParams[key], `en-US 缺少键 ${key}`).toBeDefined()
      expect(enParams[key], `键 ${key} 插值参数不一致`).toEqual(zhParams[key])
    }
  })

  it('新增组件块在两份语言中都存在', () => {
    const blocks = [
      'ui.paginator',
      'ui.dataTable',
      'ui.dataTable.matchModes',
      'ui.dataView',
      'ui.tree',
      'ui.treeTable',
      'ui.orderList',
      'ui.pickList',
      'ui.orgChart',
      'ui.virtualScroller',
      'ui.speedDial',
      'ui.inputTags'
    ]
    for (const block of blocks) {
      expect(zhKeys.some(key => key.startsWith(block)), `zh-CN 缺少 ${block}`).toBe(true)
      expect(enKeys.some(key => key.startsWith(block)), `en-US 缺少 ${block}`).toBe(true)
    }
  })
})
