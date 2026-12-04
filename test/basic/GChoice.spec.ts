import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import GCheckbox from '../../src/components/ui/basic/GCheckbox.vue'
import GRadio from '../../src/components/ui/basic/GRadio.vue'
import checkboxSource from '../../src/components/ui/basic/GCheckbox.vue?raw'
import radioSource from '../../src/components/ui/basic/GRadio.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

it('restores the previously selected radio when a grouped change is rejected', async () => {
  const w = mount(defineComponent({ setup: () => () => h('div', [
    h(GRadio, { name: 'choice', modelValue: 'a', value: 'a' }),
    h(GRadio, { name: 'choice', modelValue: 'a', value: 'b' })
  ]) }), { attachTo: document.body })
  const radios = w.findAll('input')
  // Native radio activation clears its sibling before change is dispatched.
  radios[0].element.checked = false
  radios[1].element.checked = true
  await radios[1].trigger('change')
  expect(radios.map(r => r.element.checked)).toEqual([true, false])
  w.unmount()
})

densityCases(GCheckbox, 'g-checkbox', checkboxSource)
densityCases(GRadio, 'g-radio', radioSource, { value: 'a' })

for (const component of [GCheckbox, GRadio]) {
  describe(component === GCheckbox ? 'GCheckbox' : 'GRadio', () => {
    it('blocks disabled changes and keeps native state controlled', async () => {
      const w = mount(component as typeof GRadio, { props: { modelValue: false, value: true, disabled: true } })
      const input = w.get('input')
      input.element.checked = true
      input.element.dispatchEvent(new Event('change', { bubbles: true }))
      expect(w.emitted('update:modelValue')).toBeUndefined()
      expect(input.element.checked).toBe(false)
      await w.setProps({ disabled: false })
      await input.setValue(true)
      expect(w.emitted('update:modelValue')).toEqual([[true]])
      expect(w.emitted('change')).toEqual([[true]])
      expect(input.element.checked).toBe(false)
      await w.setProps({ modelValue: true })
      expect(input.element.checked).toBe(true)
    })
  })
}
