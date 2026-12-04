export interface RadioGroupEntry {
  el: HTMLInputElement | undefined
  isChecked: () => boolean
}

const groups = new Map<string, Set<RadioGroupEntry>>()

export function registerRadio(name: string, entry: RadioGroupEntry) {
  const group = groups.get(name) ?? new Set()
  group.add(entry)
  groups.set(name, group)
}

export function unregisterRadio(name: string, entry: RadioGroupEntry) {
  const group = groups.get(name)
  group?.delete(entry)
  if (group && group.size === 0) groups.delete(name)
}

/** 受控拒绝变更后，把同名组内所有原生 radio 恢复到各自主控值。 */
export function restoreRadioGroup(name: string) {
  groups.get(name)?.forEach(entry => {
    if (entry.el) entry.el.checked = entry.isChecked()
  })
}
