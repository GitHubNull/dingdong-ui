// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { DdSettings } from '@/components/ui/icon/ddCompatIcons'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import type { VueWrapper } from '@vue/test-utils'

import { i18n } from '@/i18n'
import GRadialMenu from '@/components/ui/feedback/GRadialMenu.vue'
import type { RadialMenuItem } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const wrappers: VueWrapper[] = []

function track<T extends VueWrapper>(wrapper: T): T {
  wrappers.push(wrapper)
  return wrapper
}

function mountMenu(props: Record<string, unknown> = {}) {
  return track(
    mount(GRadialMenu, {
      global: { plugins: [i18n], stubs: { teleport: true } },
      props: { items: baseItems(), ...props },
      slots: { default: '右键区域' }
    })
  )
}

function baseItems(): RadialMenuItem[] {
  return [
    { id: 'a', label: '甲', children: [{ id: 'a1', label: '甲一' }] },
    { id: 'b', label: '乙', disabled: true },
    { id: 'c', label: '丙', children: [{ id: 'c1', label: '丙一' }] }
  ]
}

async function openAt(wrapper: VueWrapper) {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: 300,
    clientY: 200
  })
  wrapper.find('.g-radial-menu').element.dispatchEvent(event)
  await nextTick()
}

function panel(wrapper: VueWrapper) {
  return wrapper.find('[role="menu"]')
}

async function press(wrapper: VueWrapper, key: string) {
  await panel(wrapper).trigger('keydown', { key })
  await nextTick()
}

afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount()
  document.body.innerHTML = ''
})

describe('GRadialMenu keyboard navigation', () => {
  it('cycles through enabled sectors and skips disabled ones', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    await press(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('0')
    expect(wrapper.find('[data-radial-sector="1-2"]').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('甲')

    await press(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-radial-sector="1-2"]').attributes('tabindex')).toBe('0')
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('丙')

    await press(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('0')

    await press(wrapper, 'ArrowLeft')
    expect(wrapper.find('[data-radial-sector="1-2"]').attributes('tabindex')).toBe('0')

    await press(wrapper, 'ArrowDown')
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('0')

    await press(wrapper, 'ArrowUp')
    expect(wrapper.find('[data-radial-sector="1-2"]').attributes('tabindex')).toBe('0')
  })

  it('expands with Enter, selects with Space and returns with Backspace', async () => {
    const command = vi.fn()
    const wrapper = mountMenu({
      items: [
        { id: 'a', label: '甲', children: [{ id: 'a1', label: '甲一', command }] },
        { id: 'b', label: '乙' }
      ]
    })
    await openAt(wrapper)

    await press(wrapper, 'ArrowRight')
    await press(wrapper, 'Enter')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)
    expect(wrapper.find('[data-radial-sector="2-0"]').attributes('tabindex')).toBe('0')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('甲一')

    await press(wrapper, 'Backspace')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('0')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('甲')

    await press(wrapper, 'Enter')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)
    await press(wrapper, ' ')

    const select = wrapper.emitted('select') as unknown[][] | undefined
    expect(select).toHaveLength(1)
    expect((select![0][0] as RadialMenuItem).id).toBe('a1')
    expect(command).toHaveBeenCalledTimes(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('focuses the hub with Home and runs the hub shortcut with Enter', async () => {
    const command = vi.fn()
    const hubItem: RadialMenuItem = { id: 'home', label: '首页', icon: DdSettings, command }
    const wrapper = mountMenu({ hubItem })
    await openAt(wrapper)

    await press(wrapper, 'ArrowRight')
    await press(wrapper, 'Home')

    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('首页')

    await press(wrapper, 'Enter')
    expect(wrapper.emitted('hub-select')?.[0]).toEqual([hubItem])
    expect(command).toHaveBeenCalledTimes(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('returns to the parent with Backspace and closes at the root', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    await press(wrapper, 'ArrowRight')
    await press(wrapper, 'Enter')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)

    await press(wrapper, 'Backspace')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)

    await press(wrapper, 'Backspace')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('closes on Escape regardless of focus target', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)
    await press(wrapper, 'Escape')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)

    await openAt(wrapper)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('closes on Tab', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    await press(wrapper, 'Tab')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('does not activate anything without a focused sector', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    await press(wrapper, 'Enter')
    await press(wrapper, ' ')

    expect(wrapper.emitted('select')).toBeUndefined()
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
  })
})