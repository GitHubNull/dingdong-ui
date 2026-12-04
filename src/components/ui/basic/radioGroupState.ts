const states = new WeakMap<HTMLInputElement, () => boolean>()

export function registerRadio(element: HTMLInputElement, checked: () => boolean) {
  states.set(element, checked)
  return () => states.delete(element)
}

/** A native activation unchecks siblings even when the controlled model rejects it. */
export function restoreRadioGroup(target: HTMLInputElement) {
  if (!target.name) return
  const root = target.getRootNode() as ParentNode
  for (const input of root.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    const checked = states.get(input)
    if (checked && input.name === target.name && input.form === target.form) input.checked = checked()
  }
}
