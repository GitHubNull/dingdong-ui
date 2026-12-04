import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '../../src/i18n'
import GInput from '../../src/components/ui/basic/GInput.vue'
import source from '../../src/components/ui/basic/GInput.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const mountInput = (props = {}) => mount(GInput, { props, global: { plugins: [i18n] } })

densityCases(GInput, 'g-input', source)

describe('GInput contract', () => {
  it('restores the native value after a parent rejects a controlled edit', async () => {
    const w = mountInput({ modelValue: 'keep' })
    await w.get('input').setValue('edit')
    expect(w.emitted('update:modelValue')).toEqual([['edit']])
    expect(w.get('input').element.value).toBe('keep')
  })
  it('cannot clear or emit input changes while readonly or disabled', async () => {
    for (const flag of ['readonly', 'disabled']) {
      const w = mountInput({ modelValue: 'keep', clearable: true, [flag]: true })
      await w.get('button').trigger('click')
      const input = w.get('input')
      input.element.value = 'bad'
      input.element.dispatchEvent(new Event('input', { bubbles: true }))
      expect(w.emitted('update:modelValue')).toBeUndefined()
      expect(input.element.value).toBe('keep')
    }
  })
})
