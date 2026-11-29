// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { RiFolderLine, RiGlobalLine, RiSettingsLine } from '@remixicon/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, h } from 'vue'
import type { VueWrapper } from '@vue/test-utils'

import { i18n } from '@/i18n'
import GRadialMenu from '@/components/ui/feedback/GRadialMenu.vue'
import type { RadialMenuItem } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const defaultViewport = { width: window.innerWidth, height: window.innerHeight }
const wrappers: VueWrapper[] = []

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

function track<T extends VueWrapper>(wrapper: T): T {
  wrappers.push(wrapper)
  return wrapper
}

function baseItems(): RadialMenuItem[] {
  return [
    {
      id: 'file',
      label: '文件',
      icon: RiFolderLine,
      children: [
        { id: 'open', label: '打开', icon: RiFolderLine },
        { id: 'copy', label: '复制', icon: RiFolderLine }
      ]
    },
    {
      id: 'edit',
      label: '编辑',
      icon: RiGlobalLine,
      children: [{ id: 'cut', label: '剪切', icon: RiGlobalLine }]
    },
    { id: 'view', label: '视图', icon: RiSettingsLine }
  ]
}

function chainItems(): RadialMenuItem[] {
  let child: RadialMenuItem = { id: 'leaf', label: '叶子' }
  for (let level = 5; level >= 1; level--) {
    child = { id: `l${level}`, label: `第${level}层`, children: [child] }
  }
  return [child]
}

function mountMenu(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: '右键区域' }
) {
  return track(
    mount(GRadialMenu, {
      global: { plugins: [i18n], stubs: { teleport: true } },
      props: { items: baseItems(), ...props },
      slots: slots as never
    })
  )
}

async function openAt(wrapper: VueWrapper, x = 300, y = 200) {
  const root = wrapper.find('.g-radial-menu')
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y
  })
  root.element.dispatchEvent(event)
  await nextTick()
  return event
}

function anchorStyle(wrapper: VueWrapper): CSSStyleDeclaration {
  return (wrapper.find('.g-radial-menu__anchor').element as HTMLElement).style
}

function fitStyle(wrapper: VueWrapper): CSSStyleDeclaration {
  return (wrapper.find('.g-radial-menu__fit').element as HTMLElement).style
}

afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount()
  document.body.innerHTML = ''
  setViewport(defaultViewport.width, defaultViewport.height)
})

describe('GRadialMenu trigger and positioning', () => {
  it('opens at the contextmenu position and prevents the native menu', async () => {
    const wrapper = mountMenu()
    expect(wrapper.text()).toContain('右键区域')

    const event = await openAt(wrapper, 300, 200)

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('open')?.[0]).toEqual([{ x: 300, y: 200 }])
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([true])
    expect(wrapper.emitted('ring-change')?.[0]).toEqual([1])
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
    expect(anchorStyle(wrapper).left).toBe('300px')
    expect(anchorStyle(wrapper).top).toBe('200px')
    expect(anchorStyle(wrapper).zIndex).toBe('2600')
  })

  it('clamps the menu center inside the viewport', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper, 5, 5)

    expect(anchorStyle(wrapper).left).toBe('110px')
    expect(anchorStyle(wrapper).top).toBe('110px')
  })

  it('scales down on small viewports', async () => {
    setViewport(200, 200)
    const wrapper = mountMenu()
    await openAt(wrapper, 100, 100)

    expect(fitStyle(wrapper).transform.startsWith('scale(0.9')).toBe(true)
    expect(fitStyle(wrapper).width).toBe('204px')
  })

  it('passes through class and data attributes to the trigger root', () => {
    const wrapper = track(
      mount(GRadialMenu, {
        global: { plugins: [i18n], stubs: { teleport: true } },
        props: { items: baseItems() },
        attrs: { class: 'w-full', 'data-test': 'trigger' },
        slots: { default: '触发区' }
      })
    )

    const trigger = wrapper.find('.g-radial-menu')
    expect(trigger.element.classList.contains('w-full')).toBe(true)
    expect(trigger.attributes('data-test')).toBe('trigger')
  })

  it('teleports the menu to document.body', async () => {
    const wrapper = mount(GRadialMenu, {
      attachTo: document.body,
      global: { plugins: [i18n] },
      props: { items: baseItems() },
      slots: { default: '触发区' }
    })
    await openAt(wrapper)

    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    expect(wrapper.element.querySelector('[role="menu"]')).toBeNull()
    wrapper.unmount()
  })
})

describe('GRadialMenu controlled mode', () => {
  it('waits for the parent before opening and does not echo updates', async () => {
    const wrapper = mountMenu({ visible: false })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)

    await openAt(wrapper)
    expect(wrapper.emitted('update:visible')).toEqual([[true]])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)

    await wrapper.setProps({ visible: true })
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
    expect(wrapper.emitted('open')?.[0]).toEqual([{ x: 300, y: 200 }])

    await wrapper.setProps({ visible: false })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(wrapper.emitted('update:visible')).toEqual([[true]])
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('requests close without closing internally in controlled mode', async () => {
    const wrapper = mountMenu({ visible: false })
    await wrapper.setProps({ visible: true })

    await (wrapper.vm as unknown as { close: () => Promise<void> }).close()
    await nextTick()

    expect(wrapper.emitted('update:visible')).toContainEqual([false])
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    await wrapper.setProps({ visible: false })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('opens through the exposed API and falls back to the viewport center', async () => {
    const wrapper = mountMenu()
    const api = wrapper.vm as unknown as { open: (x?: number, y?: number) => void; close: () => void }

    api.open()
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
    expect(anchorStyle(wrapper).left).toBe('512px')
    expect(anchorStyle(wrapper).top).toBe('384px')

    api.close()
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

describe('GRadialMenu rendering and selection', () => {
  it('renders sectors with icons, labels and aria state', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    const menu = wrapper.find('[role="menu"]')
    expect(menu.attributes('aria-label')).toBe('环形菜单')
    expect(menu.attributes('tabindex')).toBe('-1')

    const sectors = wrapper.findAll('[data-level="1"]')
    expect(sectors).toHaveLength(3)
    expect(sectors[0].attributes('role')).toBe('menuitem')
    expect(sectors[0].attributes('aria-label')).toBe('文件')
    expect(sectors[0].attributes('aria-haspopup')).toBe('menu')
    expect(sectors[0].attributes('aria-expanded')).toBeUndefined()
    expect(sectors[0].attributes('tabindex')).toBe('-1')
    expect(sectors[2].attributes('aria-haspopup')).toBeUndefined()
    expect(wrapper.findAll('.g-radial-sector__icon svg')).toHaveLength(3)
  })

  it('shows the hovered label in the hub and restores the idle dot', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)
    expect(wrapper.find('.g-radial-menu__hub-dot').exists()).toBe(true)

    await wrapper.find('[data-radial-sector="1-0"]').trigger('mouseenter')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('文件')

    await wrapper.find('[role="menu"]').trigger('mouseleave')
    expect(wrapper.find('.g-radial-menu__hub-label').exists()).toBe(false)
    expect(wrapper.find('.g-radial-menu__hub-dot').exists()).toBe(true)
  })

  it('expands rings, switches branches and collapses on repeat click', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    await nextTick()
    expect(wrapper.findAll('[data-level="2"]')).toHaveLength(2)
    expect(wrapper.find('[data-radial-sector="1-0"]').attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('ring-change')).toEqual([[1], [2]])

    await wrapper.find('[data-radial-sector="1-1"]').trigger('click')
    await nextTick()
    const levelTwo = wrapper.findAll('[data-level="2"]')
    expect(levelTwo).toHaveLength(1)
    expect(levelTwo[0].attributes('aria-label')).toBe('剪切')

    await wrapper.find('[data-radial-sector="1-1"]').trigger('click')
    await nextTick()
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.emitted('ring-change')?.slice(-1)).toEqual([[1]])
  })

  it('emits the leaf item with its full path and closes', async () => {
    const command = vi.fn()
    const wrapper = mountMenu({
      items: [
        {
          id: 'file',
          label: '文件',
          children: [{ id: 'open', label: '打开', command }]
        }
      ]
    })
    await openAt(wrapper)
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    await nextTick()
    await wrapper.find('[data-radial-sector="2-0"]').trigger('click')

    const select = wrapper.emitted('select') as unknown[][] | undefined
    expect(select).toHaveLength(1)
    const [item, path] = select![0] as unknown as [RadialMenuItem, RadialMenuItem[]]
    expect(item.id).toBe('open')
    expect(path.map((node) => node.id)).toEqual(['file', 'open'])
    expect(command).toHaveBeenCalledTimes(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(wrapper.emitted('update:visible')?.slice(-1)).toEqual([[false]])
  })

  it('keeps the menu open when closeOnSelect is false', async () => {
    const wrapper = mountMenu({
      closeOnSelect: false,
      items: [{ label: '根操作', command: vi.fn() }]
    })
    await openAt(wrapper)
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')

    expect(wrapper.emitted('select')).toHaveLength(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
  })

  it('ignores disabled entries and renders them read-only', async () => {
    const wrapper = mountMenu({
      items: [{ label: '禁用项', disabled: true }, { label: '可用项' }]
    })
    await openAt(wrapper)

    const disabled = wrapper.find('[data-radial-sector="1-0"]')
    expect(disabled.attributes('aria-disabled')).toBe('true')
    expect(disabled.classes()).toContain('fill-gray-50')

    await disabled.trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
  })

  it('handles a single item as a full ring', async () => {
    const wrapper = mountMenu({ items: [{ label: '唯一', command: vi.fn() }] })
    await openAt(wrapper)

    const sector = wrapper.find('[data-radial-sector="1-0"]')
    expect(sector.attributes('fill-rule')).toBe('evenodd')
    await sector.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('renders only the hub for empty items and closes on hub click', async () => {
    const wrapper = mountMenu({ items: [] })
    await openAt(wrapper)

    expect(wrapper.findAll('[data-radial-sector]')).toHaveLength(0)
    const hub = wrapper.find('.g-radial-menu__hub')
    expect(hub.attributes('aria-label')).toBe('关闭菜单')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('暂无可用操作')

    await hub.trigger('click')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })
})

describe('GRadialMenu nesting limits', () => {
  it('opens five rings, suppresses a sixth and treats the fifth as a leaf', async () => {
    const wrapper = mountMenu({ items: chainItems() })
    await openAt(wrapper)

    for (let level = 1; level <= 4; level++) {
      await wrapper.find(`[data-radial-sector="${level}-0"]`).trigger('click')
      await nextTick()
    }

    expect(wrapper.find('[data-level="5"]').exists()).toBe(true)
    expect(wrapper.find('[data-level="6"]').exists()).toBe(false)
    expect(fitStyle(wrapper).width).toBe('668px')
    const fifth = wrapper.find('[data-radial-sector="5-0"]')
    expect(fifth.attributes('aria-haspopup')).toBeUndefined()
    expect(wrapper.emitted('ring-change')?.slice(-1)).toEqual([[5]])

    await fifth.trigger('click')
    const select = wrapper.emitted('select') as unknown[][] | undefined
    expect(select).toHaveLength(1)
    expect((select![0][0] as RadialMenuItem).id).toBe('l5')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('honors a smaller maxRings', async () => {
    const wrapper = mountMenu({ items: chainItems(), maxRings: 2 })
    await openAt(wrapper)
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    await nextTick()

    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)
    await wrapper.find('[data-radial-sector="2-0"]').trigger('click')

    const select = wrapper.emitted('select') as unknown[][] | undefined
    expect(select).toHaveLength(1)
    expect((select![0][0] as RadialMenuItem).id).toBe('l2')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('clamps maxRings above five', async () => {
    const wrapper = mountMenu({ items: chainItems(), maxRings: 99 })
    await openAt(wrapper)

    for (let level = 1; level <= 4; level++) {
      await wrapper.find(`[data-radial-sector="${level}-0"]`).trigger('click')
      await nextTick()
    }

    expect(wrapper.find('[data-level="5"]').exists()).toBe(true)
    expect(wrapper.find('[data-level="6"]').exists()).toBe(false)
  })
})

describe('GRadialMenu hub shortcut', () => {
  it('renders the configured hub item, shows its label and runs the command', async () => {
    const command = vi.fn()
    const hubItem: RadialMenuItem = { id: 'new', label: '新建', icon: RiSettingsLine, command }
    const wrapper = mountMenu({ hubItem })
    await openAt(wrapper)

    const hub = wrapper.find('.g-radial-menu__hub')
    expect(hub.attributes('aria-label')).toBe('新建')
    expect(hub.find('svg').exists()).toBe(true)
    expect(wrapper.find('.g-radial-menu__hub-dot').exists()).toBe(false)

    await wrapper.find('[data-radial-sector="1-0"]').trigger('mouseenter')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('文件')
    await hub.trigger('mouseenter')
    expect(wrapper.find('.g-radial-menu__hub-label').text()).toBe('新建')

    await hub.trigger('click')
    expect(wrapper.emitted('hub-select')?.[0]).toEqual([hubItem])
    expect(command).toHaveBeenCalledTimes(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('ignores a disabled hub item', async () => {
    const command = vi.fn()
    const wrapper = mountMenu({ hubItem: { label: '新建', disabled: true, command } })
    await openAt(wrapper)

    const hub = wrapper.find('.g-radial-menu__hub')
    expect(hub.attributes('aria-disabled')).toBe('true')
    expect(hub.classes()).toContain('cursor-not-allowed')

    await hub.trigger('click')
    expect(wrapper.emitted('hub-select')).toBeUndefined()
    expect(command).not.toHaveBeenCalled()
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
  })

  it('falls back to navigation when hubItem is not configured', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    expect(wrapper.find('.g-radial-menu__hub').attributes('aria-label')).toBe('关闭菜单')
    expect(wrapper.find('.g-radial-menu__hub').find('.g-radial-menu__hub-dot').exists()).toBe(true)

    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.g-radial-menu__hub').attributes('aria-label')).toBe('返回上一层')

    await wrapper.find('.g-radial-menu__hub').trigger('click')
    await nextTick()
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    await wrapper.find('.g-radial-menu__hub').trigger('click')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })
})

describe('GRadialMenu slots and lifecycle', () => {
  it('forwards the item slot and replaces the hub with the center slot', async () => {
    const wrapper = mountMenu(
      {},
      {
        default: '触发区',
        item: (scope: { item: RadialMenuItem }) => h('span', { class: 'slot-label' }, scope.item.label),
        center: (scope: { label: string }) => h('span', { class: 'slot-center' }, scope.label || '空')
      }
    )
    await openAt(wrapper)

    expect(wrapper.findAll('.g-radial-sector__icon .slot-label').map((node) => node.text())).toEqual([
      '文件',
      '编辑',
      '视图'
    ])
    expect(wrapper.find('.g-radial-menu__hub-dot').exists()).toBe(false)
    expect(wrapper.find('.g-radial-menu__hub').text()).toBe('空')

    await wrapper.find('[data-radial-sector="1-0"]').trigger('mouseenter')
    expect(wrapper.find('.g-radial-menu__hub').text()).toBe('文件')
  })

  it('closes on outside pointerdown and keeps open for inside pointerdown', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    wrapper.find('[role="menu"]').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('prevents the native menu inside the panel', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)

    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    wrapper.find('[role="menu"]').element.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
  })

  it('closes on window scroll and rescales on resize', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper, 300, 300)
    expect(fitStyle(wrapper).transform).toBe('scale(1)')

    setViewport(200, 200)
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(fitStyle(wrapper).transform.startsWith('scale(0.9')).toBe(true)

    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('resets nesting when reopened', async () => {
    const wrapper = mountMenu()
    await openAt(wrapper)
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    await nextTick()
    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    await openAt(wrapper)

    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-level="1"]')).toHaveLength(3)
    expect(wrapper.findAll('[role="menu"]')).toHaveLength(1)
  })

  it('removes document listeners when closed', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const wrapper = mountMenu()
    await openAt(wrapper)

    ;(wrapper.vm as unknown as { close: () => void }).close()
    await nextTick()

    const types = removeSpy.mock.calls.map(([type]) => type)
    expect(types).toContain('pointerdown')
    expect(types).toContain('contextmenu')
    expect(types).toContain('keydown')
    removeSpy.mockRestore()
  })

  it('removes document listeners when unmounted while open', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const wrapper = mountMenu()
    await openAt(wrapper)

    wrapper.unmount()
    wrappers.pop()

    const types = removeSpy.mock.calls.map(([type]) => type)
    expect(types).toContain('pointerdown')
    expect(types).toContain('keydown')
    removeSpy.mockRestore()
  })
})