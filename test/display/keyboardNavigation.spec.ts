// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import {
  clampIndex,
  isInteractiveTarget,
  moveIndex,
  rangeIndices
} from '@/components/ui/display/composables/keyboardNavigation'

describe('keyboardNavigation 纯工具', () => {
  it('clampIndex 限制在 [0, length-1]，空集返回 -1', () => {
    expect(clampIndex(-3, 4)).toBe(0)
    expect(clampIndex(2, 4)).toBe(2)
    expect(clampIndex(9, 4)).toBe(3)
    expect(clampIndex(0, 0)).toBe(-1)
  })

  it('moveIndex 在边界停住', () => {
    expect(moveIndex(0, 1, 4)).toBe(1)
    expect(moveIndex(3, 1, 4)).toBe(3)
    expect(moveIndex(0, -1, 4)).toBe(0)
  })

  it('rangeIndices 返回双向闭区间', () => {
    expect(rangeIndices(1, 3)).toEqual([1, 2, 3])
    expect(rangeIndices(3, 1)).toEqual([1, 2, 3])
    expect(rangeIndices(2, 2)).toEqual([2])
  })

  it('isInteractiveTarget 识别行内交互元素', () => {
    const host = document.createElement('div')
    host.innerHTML = [
      '<button>go</button>',
      '<input />',
      '<select></select>',
      '<a href="#">link</a>',
      '<div contenteditable="true"></div>',
      '<div role="checkbox"></div>',
      '<span class="plain"></span>',
      '<div><span class="nested"><button>deep</button></span></div>'
    ].join('')
    const [button, input, select, link, editable, roleBox, plain, nestedButton] = Array.from(host.children) as HTMLElement[]
    expect(isInteractiveTarget(button)).toBe(true)
    expect(isInteractiveTarget(input)).toBe(true)
    expect(isInteractiveTarget(select)).toBe(true)
    expect(isInteractiveTarget(link)).toBe(true)
    expect(isInteractiveTarget(editable)).toBe(true)
    expect(isInteractiveTarget(roleBox)).toBe(true)
    expect(isInteractiveTarget(plain)).toBe(false)
    expect(isInteractiveTarget(nestedButton.querySelector('button')!)).toBe(true)
    expect(isInteractiveTarget(null)).toBe(false)
    expect(isInteractiveTarget(window)).toBe(false)
  })
})
