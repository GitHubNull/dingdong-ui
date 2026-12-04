import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '../../src/i18n'
import GButtonGroup from '../../src/components/ui/basic/GButtonGroup.vue'
import GButton from '../../src/components/ui/basic/GButton.vue'
import source from '../../src/components/ui/basic/GButtonGroup.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

densityCases(GButtonGroup, 'g-button-group', source, {}, 'container')

describe('GButtonGroup contract', () => {
  it('honors separated=false and explicit spacing=0, including vertical groups', async () => {
    const w = mount(GButtonGroup, { props: { separated: false, spacing: 0, layout: 'vertical', density: 'loose' } })
    expect(w.classes()).not.toContain('g-button-group--separated')
    expect((w.element as HTMLElement).style.gap).toBe('0px')
    await w.setProps({ separated: true, spacing: 7 })
    expect(w.classes()).toContain('g-button-group--separated')
    expect((w.element as HTMLElement).style.gap).toBe('7px')
    await w.setProps({ spacing: undefined })
    expect((w.element as HTMLElement).style.gap).toBe('')
  })
  it('provides reactive child size without overriding an explicit child size', async () => {
    const w = mount(GButtonGroup, { props: { size: 'xs' }, global: { plugins: [i18n] }, slots: {
      default: () => [h(GButton, {}, () => 'first'), h(GButton, { size: 'lg' }, () => 'second')]
    } })
    expect(w.findAll('button')[0].classes()).toContain('text-xs')
    expect(w.findAll('button')[1].classes()).toContain('text-lg')
    await w.setProps({ size: 'xl' })
    expect(w.findAll('button')[0].classes()).toContain('text-xl')
  })
  it('activates one enabled button at a time when exclusive is enabled', async () => {
    const w = mount(GButtonGroup, { props: { exclusive: true }, global: { plugins: [i18n] }, slots: {
      default: () => [h(GButton, {}, () => 'first'), h(GButton, {}, () => 'second'), h(GButton, { disabled: true }, () => 'locked')]
    } })
    const buttons = w.findAll('button')
    await buttons[0].trigger('click')
    expect(buttons.map(b => b.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])
    await buttons[1].trigger('click')
    await buttons[2].trigger('click')
    expect(buttons.map(b => b.attributes('aria-pressed'))).toEqual(['false', 'true', 'false'])
    await w.setProps({ exclusive: false })
    expect(buttons[1].attributes('aria-pressed')).toBeUndefined()
  })
})
