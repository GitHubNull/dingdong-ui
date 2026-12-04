import { mount, type VueWrapper } from '@vue/test-utils'
import { RiFolderLine, RiGlobalLine, RiSettingsLine } from '@remixicon/vue'
import { afterEach } from 'vitest'
import { nextTick } from 'vue'
import { i18n } from '@/i18n'
import GRadialMenu from '@/components/ui/feedback/GRadialMenu.vue'
import type { RadialMenuItem } from '@/components/ui/types'

const defaultViewport = { width: window.innerWidth, height: window.innerHeight }
export const wrappers: VueWrapper[] = []

export function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

export function track<T extends VueWrapper>(wrapper: T): T {
  wrappers.push(wrapper)
  return wrapper
}

export function baseItems(): RadialMenuItem[] {
  return [
    {
      id: 'file', label: '文件', icon: RiFolderLine,
      children: [
        { id: 'open', label: '打开', icon: RiFolderLine },
        { id: 'copy', label: '复制', icon: RiFolderLine }
      ]
    },
    {
      id: 'edit', label: '编辑', icon: RiGlobalLine,
      children: [{ id: 'cut', label: '剪切', icon: RiGlobalLine }]
    },
    { id: 'view', label: '视图', icon: RiSettingsLine }
  ]
}

export function chainItems(): RadialMenuItem[] {
  let child: RadialMenuItem = { id: 'leaf', label: '叶子' }
  for (let level = 5; level >= 1; level--) {
    child = { id: `l${level}`, label: `第${level}层`, children: [child] }
  }
  return [child]
}

export function mountMenu(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: '右键区域' }
) {
  return track(mount(GRadialMenu, {
    global: { plugins: [i18n], stubs: { teleport: true } },
    props: { items: baseItems(), ...props },
    slots: slots as never
  }))
}

export async function openAt(wrapper: VueWrapper, x = 300, y = 200) {
  const event = new MouseEvent('contextmenu', {
    bubbles: true, cancelable: true, clientX: x, clientY: y
  })
  wrapper.find('.g-radial-menu').element.dispatchEvent(event)
  await nextTick()
  return event
}

export function anchorStyle(wrapper: VueWrapper): CSSStyleDeclaration {
  return (wrapper.find('.g-radial-menu__anchor').element as HTMLElement).style
}

export function fitStyle(wrapper: VueWrapper): CSSStyleDeclaration {
  return (wrapper.find('.g-radial-menu__fit').element as HTMLElement).style
}

// 每个导入者独立注册清理，避免 Teleport 和全局监听器泄漏到下个用例。
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount()
  document.body.innerHTML = ''
  setViewport(defaultViewport.width, defaultViewport.height)
})
