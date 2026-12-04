/** Native disabled state, including disabled fieldsets (and their first-legend exception). */
export function isControlDisabled(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement) {
  if (element.disabled) return true
  let fieldset = element.closest('fieldset[disabled]')
  while (fieldset) {
    const legend = Array.from(fieldset.children).find(child => child.tagName === 'LEGEND')
    if (!legend?.contains(element)) return true
    fieldset = fieldset.parentElement?.closest('fieldset[disabled]') ?? null
  }
  return false
}
