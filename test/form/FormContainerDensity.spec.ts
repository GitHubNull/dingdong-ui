// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GForm from '@/components/ui/form/GForm.vue'
import GFormItem from '@/components/ui/form/GFormItem.vue'
import GFieldset from '@/components/ui/form/GFieldset.vue'
import GValidation from '@/components/ui/form/GValidation.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const components = [
  [GForm, 'GForm', 'g-form', '.g-form__fields'],
  [GFormItem, 'GFormItem', 'g-form-item', '.g-form-item__feedback'],
  [GFieldset, 'GFieldset', 'g-fieldset', '.g-fieldset__content'],
  [GValidation, 'GValidation', 'g-validation', '.g-validation__control']
] as const
const levels = [['tight', 2], ['compact', 4], ['normal', 8], ['relaxed', 12], ['loose', 16]] as const
for (const [component, file, namespace, target] of components) {
  describe(`${file} density`, () => {
    it.each(levels)('receives %s as a real prop and binds spacing tokens', async (density, gap) => {
      const w = mount(component as any, { global: { plugins: [i18n] }, props: { density }, attrs: { style: 'color: red' } })
      expect((w.props() as Record<string, unknown>).density).toBe(density)
      expect(w.attributes('style')).toContain(`--${namespace}-density-gap: ${gap}px`)
      expect(w.attributes('style')).toContain('color: red')
      const source = readFileSync(resolve(process.cwd(), `src/components/ui/form/${file}.vue`), 'utf8')
      expect(source).toContain(target)
      expect(source).toContain(`var(--${namespace}-density-gap`)
      await w.setProps({ density: undefined })
      expect(w.attributes('style')).toContain(`--${namespace}-density-gap: initial`)
      w.unmount()
    })
  })
}
it('inherits dynamically and restores inheritance after removing a local override', async () => {
  const w = mount(GForm, { props: { density: 'compact' }, global: { plugins: [i18n] }, slots: {
    default: () => h(GFieldset, {}, { default: () => h(GFormItem, { density: 'loose' }, { default: () => h(GValidation) }) })
  } })
  expect(w.getComponent(GFieldset).attributes('style')).toContain('--g-fieldset-density-gap: 4px')
  expect(w.getComponent(GValidation).attributes('style')).toContain('--g-validation-density-gap: 16px')
  await w.setProps({ density: 'tight' })
  expect(w.getComponent(GFieldset).attributes('style')).toContain('--g-fieldset-density-gap: 2px')
  w.unmount()
})
