// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  SPEED_DIAL_DIFF_X_VAR,
  SPEED_DIAL_DIFF_Y_VAR,
  arrowKeyAction,
  calculatePointStyle,
  calculateTransitionDelay,
  directionFlex,
  effectiveRadius,
  isLinearType
} from '@/components/ui/feedback/speedDialUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('speedDialUtils', () => {
  it('isLinearType 缺省视为 linear', () => {
    expect(isLinearType(undefined)).toBe(true)
    expect(isLinearType('linear')).toBe(true)
    expect(isLinearType('circle')).toBe(false)
  })

  it('effectiveRadius 缺省回退 count*20', () => {
    // 显式 0 是精确半径，不再等同于未传（density 优先级契约）。
    expect(effectiveRadius(0, 5)).toBe(0)
    expect(effectiveRadius(undefined, 4)).toBe(80)
    expect(effectiveRadius(120, 5)).toBe(120)
  })

  it('calculateTransitionDelay 展开正序、收起逆序', () => {
    expect(calculateTransitionDelay(2, 5, 30, true)).toBe(60)
    expect(calculateTransitionDelay(2, 5, 30, false)).toBe(60)
    expect(calculateTransitionDelay(0, 5, 30, false)).toBe(120)
  })

  it('circle 按整圆均布，坐标带 CSS 变量补偿', () => {
    const style = calculatePointStyle(0, 4, 'circle', 'up', 100)
    expect(style.left).toBe(`calc(100px + var(${SPEED_DIAL_DIFF_X_VAR}, 0px))`)
    expect(style.top).toBe(`calc(0px + var(${SPEED_DIAL_DIFF_Y_VAR}, 0px))`)
    const quarter = calculatePointStyle(1, 4, 'circle', 'up', 100)
    const leftValue = Number(quarter.left!.match(/calc\(([-\d.e]+)px/)?.[1])
    expect(leftValue).toBeCloseTo(0, 10)
    expect(quarter.top).toContain('calc(100px')
  })

  it('semi-circle 四方向落点（统一带符号 left/top）', () => {
    const up = calculatePointStyle(0, 3, 'semi-circle', 'up', 80)
    expect(Object.keys(up).sort()).toEqual(['left', 'top'])
    expect(up.top).toContain('calc(0px')
    const down = calculatePointStyle(0, 3, 'semi-circle', 'down', 80)
    expect(Object.keys(down).sort()).toEqual(['left', 'top'])
    const left = calculatePointStyle(0, 3, 'semi-circle', 'left', 80)
    expect(Object.keys(left).sort()).toEqual(['left', 'top'])
    expect(left.left).toContain('calc(0px')
    expect(left.top).toContain('calc(80px')
    const right = calculatePointStyle(0, 3, 'semi-circle', 'right', 80)
    expect(Object.keys(right).sort()).toEqual(['left', 'top'])
    // 半圆首尾项分别位于 0° 与 180°
    const first = calculatePointStyle(0, 3, 'semi-circle', 'up', 80)
    const last = calculatePointStyle(2, 3, 'semi-circle', 'up', 80)
    expect(first.left).toContain('calc(80px')
    expect(last.left).toContain('calc(-80px')
    // 中项在正上方：top 为 -80
    const middle = calculatePointStyle(1, 3, 'semi-circle', 'up', 80)
    expect(middle.top).toContain('calc(-80px')
  })

  it('quarter-circle 四角落点（统一带符号 left/top）', () => {
    const upLeft = calculatePointStyle(0, 3, 'quarter-circle', 'up-left', 80)
    expect(Object.keys(upLeft).sort()).toEqual(['left', 'top'])
    expect(upLeft.left).toContain('calc(-80px')
    expect(upLeft.top).toContain('calc(0px')
    const upRight = calculatePointStyle(0, 3, 'quarter-circle', 'up-right', 80)
    expect(Object.keys(upRight).sort()).toEqual(['left', 'top'])
    expect(upRight.left).toContain('calc(80px')
    const downLeft = calculatePointStyle(0, 3, 'quarter-circle', 'down-left', 80)
    expect(Object.keys(downLeft).sort()).toEqual(['left', 'top'])
    expect(downLeft.left).toContain('calc(0px')
    expect(downLeft.top).toContain('calc(80px')
    const downRight = calculatePointStyle(0, 3, 'quarter-circle', 'down-right', 80)
    expect(Object.keys(downRight).sort()).toEqual(['left', 'top'])
    expect(downRight.left).toContain('calc(0px')
    expect(downRight.top).toContain('calc(80px')
  })

  it('linear 类型与空列表不计算坐标', () => {
    expect(calculatePointStyle(0, 5, 'linear', 'up', 80)).toEqual({})
    expect(calculatePointStyle(0, 0, 'circle', 'up', 80)).toEqual({})
  })

  it('directionFlex 与 PrimeVue 一致', () => {
    expect(directionFlex('up')).toEqual({ root: 'column-reverse', alignItems: 'center' })
    expect(directionFlex('down')).toEqual({ root: 'column', alignItems: 'center' })
    expect(directionFlex('left')).toEqual({ root: 'row-reverse', justifyContent: 'center' })
    expect(directionFlex('right')).toEqual({ root: 'row', justifyContent: 'center' })
  })

  it('arrowKeyAction 方向映射', () => {
    expect(arrowKeyAction('up', 'ArrowUp')).toBe('next')
    expect(arrowKeyAction('down', 'ArrowUp')).toBe('prev')
    expect(arrowKeyAction('down', 'ArrowDown')).toBe('next')
    expect(arrowKeyAction('left', 'ArrowLeft')).toBe('next')
    expect(arrowKeyAction('right', 'ArrowRight')).toBe('next')
    expect(arrowKeyAction('up-left', 'ArrowRight')).toBe('next')
    expect(arrowKeyAction('up', 'Enter')).toBeNull()
  })
})
