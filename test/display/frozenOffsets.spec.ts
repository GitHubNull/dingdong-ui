import { describe, expect, it } from 'vitest'

import { computeFrozenOffsets, parsePxWidth } from '@/components/ui/display/dataTableRows'

function col(uid: number, frozen?: boolean, alignFrozen?: 'left' | 'right', width?: string | number) {
  return {
    uid,
    props: {
      frozen,
      alignFrozen,
      style: width !== undefined ? { width } : undefined
    }
  }
}

describe('parsePxWidth', () => {
  it('解析 number 与 px 字符串，其它单位返回 undefined', () => {
    expect(parsePxWidth(120)).toBe(120)
    expect(parsePxWidth('120px')).toBe(120)
    expect(parsePxWidth(' 80.5px ')).toBe(80.5)
    expect(parsePxWidth('50%')).toBeUndefined()
    expect(parsePxWidth(undefined)).toBeUndefined()
  })

  it('rem/em 按根字号折算（默认 16px，可覆盖）', () => {
    expect(parsePxWidth('4.5rem')).toBe(72)
    expect(parsePxWidth('2em')).toBe(32)
    expect(parsePxWidth('4.5rem', 10)).toBe(45)
  })
})

describe('computeFrozenOffsets', () => {
  it('左侧冻结列按顺序累计宽度', () => {
    const columns = [col(1, true, 'left', '100px'), col(2, true, 'left', '80px'), col(3), col(4)]
    const offsets = computeFrozenOffsets(columns)
    expect(offsets.get(columns[0].props)).toBe(0)
    expect(offsets.get(columns[1].props)).toBe(100)
    expect(offsets.has(columns[2].props)).toBe(false)
  })

  it('右侧冻结列倒序累计', () => {
    const columns = [col(1), col(2, true, 'right', '60px'), col(3, true, 'right', '40px')]
    const offsets = computeFrozenOffsets(columns)
    // 最右侧列偏移 0，其左侧的冻结列偏移 = 最右列宽
    expect(offsets.get(columns[2].props)).toBe(0)
    expect(offsets.get(columns[1].props)).toBe(40)
  })

  it('widthOf 优先于 style.width；未声明宽度按 0 累计', () => {
    const columns = [col(1, true, 'left', '100px'), col(2, true, 'left'), col(3, true, 'left')]
    const offsets = computeFrozenOffsets(columns, c => (c.uid === 1 ? 150 : undefined))
    expect(offsets.get(columns[0].props)).toBe(0)
    expect(offsets.get(columns[1].props)).toBe(150)
    expect(offsets.get(columns[2].props)).toBe(150)
  })

  it('alignFrozen 缺省视为左侧', () => {
    const columns = [col(1, true, undefined, '50px'), col(2, true, 'left', '50px')]
    const offsets = computeFrozenOffsets(columns)
    expect(offsets.get(columns[1].props)).toBe(50)
  })
})
