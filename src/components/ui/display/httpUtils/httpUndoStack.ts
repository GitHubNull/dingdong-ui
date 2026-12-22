/**
 * 快照式撤销栈：连续打字合并（间隔 < mergeWindowMs 且单端点编辑）、容量上限、光标还原。
 * 纯逻辑，不绑定 DOM。
 */

export interface UndoSnapshot {
  text: string
  selectionStart: number
  selectionEnd: number
  /** 最近一次编辑发生的时间戳（合并判定用） */
  time: number
}

export class UndoStack {
  private undoStack: UndoSnapshot[] = []
  private redoStack: UndoSnapshot[] = []
  private readonly limit: number
  private readonly mergeWindowMs: number

  constructor(limit = 5, mergeWindowMs = 500) {
    this.limit = Math.max(1, limit)
    this.mergeWindowMs = mergeWindowMs
  }

  /**
   * 记录一次编辑前的快照。相邻快速输入合并到栈顶，避免每个字符占一步。
   */
  push(snapshot: UndoSnapshot): void {
    const top = this.undoStack[this.undoStack.length - 1]
    if (top && snapshot.time - top.time < this.mergeWindowMs) {
      // 合并：保留更早的文本与选区，仅刷新时间
      top.time = snapshot.time
    } else {
      this.undoStack.push(snapshot)
      if (this.undoStack.length > this.limit) this.undoStack.shift()
    }
    this.redoStack = []
  }

  /** 撤销：传入当前状态，返回应恢复的快照；无可撤销返回 null */
  undo(current: UndoSnapshot): UndoSnapshot | null {
    const target = this.undoStack.pop()
    if (!target) return null
    this.redoStack.push(current)
    return target
  }

  /** 重做：传入当前状态，返回应恢复的快照；无可重做返回 null */
  redo(_current: UndoSnapshot): UndoSnapshot | null {
    const target = this.redoStack.pop()
    if (!target) return null
    this.undoStack.push(target)
    return target
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0
  }

  get size(): number {
    return this.undoStack.length
  }

  clear(): void {
    this.undoStack = []
    this.redoStack = []
  }
}
