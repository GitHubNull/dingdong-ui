export type ValidationTrigger = 'blur' | 'change' | 'input'
export const isMissing = (value: unknown) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)
export function matchesPattern(pattern: RegExp, value: unknown) {
  // Do not mutate the caller's stateful /g or /y expression.
  return new RegExp(pattern.source, pattern.flags).test(String(value))
}
export function leavesRegion(event: FocusEvent) {
  return !event.relatedTarget || !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)
}
