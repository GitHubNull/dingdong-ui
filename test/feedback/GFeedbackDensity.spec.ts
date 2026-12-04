import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDensity } from '../../src/composables/useDensity'
import GModal from '../../src/components/ui/feedback/GModal.vue'
import GDropdown from '../../src/components/ui/feedback/GDropdown.vue'
import GConfirm from '../../src/components/ui/feedback/GConfirm.vue'
import GTooltip from '../../src/components/ui/feedback/GTooltip.vue'
import GDropdownItem from '../../src/components/ui/feedback/GDropdownItem.vue'
import GAlert from '../../src/components/ui/feedback/GAlert.vue'
import GMessage from '../../src/components/ui/feedback/GMessage.vue'
import GLoading from '../../src/components/ui/feedback/GLoading.vue'
import GSpinner from '../../src/components/ui/feedback/GSpinner.vue'
import GToast from '../../src/components/ui/feedback/GToast.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = ''; vi.useRealTimers() })
const Provider = defineComponent({
  props: { density: String },
  setup(props, { slots }) { useDensity(() => props.density, 'control', 'test'); return () => slots.default?.() }
})
const cases: [string, Component, string, boolean][] = [
  ['modal', GModal, '.g-modal', true], ['dropdown', GDropdown, '.g-dropdown__menu', true],
  ['confirm', GConfirm, '.g-confirm', true], ['tooltip', GTooltip, '.g-tooltip__popup', false],
  ['dropdown-item', GDropdownItem, '.g-dropdown-item', false], ['alert', GAlert, '.g-alert', false],
  ['message', GMessage, '.g-message-container', false], ['loading', GLoading, '.g-loading', false],
  ['spinner', GSpinner, '.g-spinner', false], ['toast', GToast, '.toast-container', false]
]

describe.each(cases)('%s density', (name, component, selector, container) => {
  it('binds density tokens to real spacing rules without changing ordinary font size', () => {
    const names: Record<string, string> = { modal: 'Modal', dropdown: 'Dropdown', confirm: 'Confirm', tooltip: 'Tooltip', 'dropdown-item': 'DropdownItem', alert: 'Alert', message: 'Message', loading: 'Loading', spinner: 'Spinner', toast: 'Toast' }
    const source = readFileSync(resolve(process.cwd(), `src/components/ui/feedback/G${names[name]}.vue`), 'utf8')
    if (name === 'modal') {
      expect(source).toContain('padding: `${tokens.value.py}px ${tokens.value.px}px`')
      for (const part of ['header', 'body', 'footer']) expect(source).toContain(`:style="areaStyle('${part}')"`)
    } else if (name === 'spinner') {
      expect(source).toContain('props.size ?? tokens.value?.iconSize ?? 32')
      expect(source).toContain('width: size')
      expect(source).toContain('height: size')
    } else {
      expect(source).toContain(`padding: var(--g-${name}-density-py,`)
      expect(source).toContain(`var(--g-${name}-density-px,`)
    }
    expect(source).not.toMatch(/font-size:\s*var\(--g-[\w-]+-density/)
    expect(source).not.toMatch(/zoom:/)
  })

  it('supports every level, preserves defaults and reacts to inherited/local removal', async () => {
    vi.useFakeTimers()
    const inherited = ref<string>(); const local = ref<string>()
    const w = mount(defineComponent({ setup: () => () => h(Provider, { density: inherited.value }, {
      default: () => h(component, { density: local.value, modelValue: true }, { default: () => 'content' })
    }) }), { attachTo: document.body })
    wrappers.push(w)
    if (name === 'dropdown') await w.find('.g-dropdown__trigger').trigger('click')
    if (name === 'tooltip') { await w.find('.g-tooltip').trigger('mouseenter'); vi.advanceTimersByTime(100); await nextTick() }
    const el = () => document.querySelector(selector) as HTMLElement
    const px = () => el().style.getPropertyValue(`--g-${name}-density-px`)
    expect(px()).toBe('initial')
    const values = container ? ['tight', 'compact', 'normal', 'relaxed', 'loose'] : ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl']
    const expected = container ? [4, 8, 16, 24, 32] : [4, 6, 8, 12, 16, 20, 24]
    for (const [index, value] of values.entries()) {
      local.value = value; await nextTick()
      expect(px()).toBe(`${expected[index]}px`)
      expect(el().hasAttribute('density')).toBe(false)
    }
    inherited.value = 'xs'; local.value = undefined; await nextTick()
    expect(px()).toBe(container ? '8px' : '6px')
    local.value = values[0]; inherited.value = 'xxl'; await nextTick()
    expect(px()).toBe('4px')
    local.value = undefined; await nextTick()
    expect(px()).toBe(container ? '32px' : '24px')
    inherited.value = undefined; await nextTick()
    expect(px()).toBe('initial')
  })
})

it('resolves Modal header/body/footer compact tri-state and flush before density', async () => {
  const options = ref<Record<string, unknown>>({ modelValue: true, compact: false, compactHeader: false })
  const w = mount(Provider, { props: { density: 'xxl' }, slots: { default: () => h(GModal, options.value as any,
    { default: () => 'body', footer: () => 'footer' }) }, attachTo: document.body })
  wrappers.push(w)
  const set = async (values: Record<string, unknown>) => { options.value = { ...options.value, ...values }; await nextTick() }
  const area = (name: string) => document.querySelector(`.g-modal__${name}`) as HTMLElement
  expect(area('body').style.padding).toBe('16px 24px')
  expect(area('header').style.padding).toBe('16px 24px')
  await set({ compact: undefined, compactHeader: true })
  expect(area('body').style.padding).toBe('24px 32px')
  expect(area('header').style.padding).toBe('8px 16px')
  await set({ density: 'tight' })
  expect(area('body').style.padding).toBe('2px 4px')
  expect(area('header').style.padding).toBe('2px 4px')
  await set({ bodyClass: 'g-modal__body--flush' })
  expect(area('body').style.padding).toBe('0px')
})

it('lets exact Spinner size win while density alone changes graphic size', async () => {
  const w = mount(GSpinner, { props: { density: 'xxl' } }); wrappers.push(w)
  expect((w.element as HTMLElement).style.width).toBe('32px')
  await w.setProps({ density: 'xxs' })
  expect((w.element as HTMLElement).style.width).toBe('12px')
  await w.setProps({ size: 0 })
  expect((w.element as HTMLElement).style.width).toBe('0px')
  await w.setProps({ size: '2rem' })
  expect((w.element as HTMLElement).style.width).toBe('2rem')
})
