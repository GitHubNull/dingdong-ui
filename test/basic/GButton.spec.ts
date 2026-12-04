// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { i18n } from '@/i18n'
import GButton from '@/components/ui/basic/GButton.vue'
import source from '../../src/components/ui/basic/GButton.vue?raw'
import { densityCases } from './densityCases'

densityCases(GButton, 'g-button', source)

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountButton(props: Record<string, unknown> = {}) {
  return mount(GButton, {
    global: { plugins: [i18n] },
    props,
    slots: { default: '操作' }
  })
}

describe('GButton disabled/loading contrast', () => {
  it('uses readable gray palette instead of opacity for disabled buttons', () => {
    const wrapper = mountButton({ disabled: true, variant: 'primary' })
    const classes = wrapper.classes()

    expect(classes).toContain('bg-gray-100')
    expect(classes).toContain('text-gray-500')
    expect(classes).not.toContain('opacity-50')
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it('keeps variant background while loading so the spinner stays visible', () => {
    const wrapper = mountButton({ loading: true, variant: 'primary' })
    const classes = wrapper.classes()

    expect(classes).toContain('bg-primary-500')
    expect(classes).toContain('text-white')
    expect(classes).not.toContain('opacity-50')
    expect(wrapper.find('.loading-spinner').exists()).toBe(true)
  })
})
