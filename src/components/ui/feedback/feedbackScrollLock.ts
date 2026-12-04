// 每个持有者只能释放自己的锁；最后释放时恢复原始内联 overflow（含 priority）。
const holders = new Set<symbol>()
let body: HTMLElement | undefined
let overflow = ''
let priority = ''

export function setFeedbackScrollLock(owner: symbol, locked: boolean) {
  if (typeof document === 'undefined') return
  if (locked) {
    if (holders.has(owner)) return
    if (!holders.size) {
      body = document.body
      overflow = body.style.getPropertyValue('overflow')
      priority = body.style.getPropertyPriority('overflow')
      body.style.setProperty('overflow', 'hidden')
    }
    holders.add(owner)
  } else if (holders.delete(owner) && !holders.size && body) {
    if (overflow) body.style.setProperty('overflow', overflow, priority)
    else body.style.removeProperty('overflow')
    body = undefined
  }
}
