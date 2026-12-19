// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { UndoStack } from '@/components/ui/display/httpUtils/httpUndoStack'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const snap = (text: string, time: number) => ({ text, selectionStart: text.length, selectionEnd: text.length, time })

describe('httpUndoStack', () => {
  it('undo 返回上一快照并支持 redo', () => {
    const stack = new UndoStack(5, 0) // mergeWindow=0 关闭合并
    stack.push(snap('a', 1))
    stack.push(snap('ab', 2))
    const undone = stack.undo(snap('abc', 3))
    expect(undone?.text).toBe('ab')
    const redone = stack.redo(snap('ab', 4))
    expect(redone?.text).toBe('abc')
  })

  it('容量上限 5：超出丢最旧', () => {
    const stack = new UndoStack(5, 0)
    for (let i = 0; i < 7; i++) stack.push(snap(`v${i}`, i * 1000))
    expect(stack.size).toBe(5)
    // 连续 undo 5 次后应到达 v2（最早的 v0/v1 被丢弃）
    let current = snap('v7', 7000)
    for (let i = 0; i < 5; i++) {
      const t = stack.undo(current)
      expect(t).not.toBeNull()
      current = t!
    }
    expect(current.text).toBe('v2')
    expect(stack.canUndo).toBe(false)
  })

  it('合并窗口内的连续输入合并为一步', () => {
    const stack = new UndoStack(5, 500)
    stack.push(snap('a', 1000))
    stack.push(snap('ab', 1100))
    stack.push(snap('abc', 1200))
    expect(stack.size).toBe(1)
    // 超出窗口 → 新的一步
    stack.push(snap('abcd', 2000))
    expect(stack.size).toBe(2)
  })

  it('undo 清空后再 redo；新 push 清空 redo 栈', () => {
    const stack = new UndoStack(5, 0)
    stack.push(snap('a', 1))
    stack.undo(snap('ab', 2))
    expect(stack.canRedo).toBe(true)
    stack.push(snap('ax', 3))
    expect(stack.canRedo).toBe(false)
  })

  it('空栈 undo/redo 返回 null', () => {
    const stack = new UndoStack()
    expect(stack.undo(snap('x', 1))).toBeNull()
    expect(stack.redo(snap('x', 1))).toBeNull()
  })

  it('clear 重置', () => {
    const stack = new UndoStack(5, 0)
    stack.push(snap('a', 1))
    stack.clear()
    expect(stack.canUndo).toBe(false)
  })
})
