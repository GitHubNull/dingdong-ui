// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpMessageSearchBar from '@/components/ui/display/GHttpMessageSearchBar.vue'
import { useExpandableSearchBar } from '@/components/ui/display/composables/useExpandableSearchBar'
import { matchShortcut, parseShortcut } from '@/components/ui/display/httpUtils/httpShortcut'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

afterEach(() => {
  vi.useRealTimers()
})

describe('useExpandableSearchBar 状态机', () => {
  it('默认展开（对齐原界面常态），收起按钮收缩为细条', async () => {
    const w = mount(GHttpMessageSearchBar, { global })
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(false)
    await w.get('[data-testid="search-collapse"]').trigger('click')
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(true)
    expect(w.find('.g-http-search-bar__body').exists()).toBe(false)
  })

  it('细条点击重新展开', async () => {
    const w = mount(GHttpMessageSearchBar, { global })
    await w.get('[data-testid="search-collapse"]').trigger('click')
    await w.find('[data-testid="search-strip"]').trigger('click')
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
  })

  it('折叠态显示搜索图标、文字与抓手提示，根节点带 collapsed 热区类', async () => {
    const w = mount(GHttpMessageSearchBar, { global })
    await w.get('[data-testid="search-collapse"]').trigger('click')
    const root = w.get('.g-http-search-bar')
    expect(root.classes()).toContain('g-http-search-bar--collapsed')
    const strip = w.get('[data-testid="search-strip"]')
    expect(strip.attributes('title')).toBe('展开搜索栏')
    expect(strip.find('.g-http-search-bar__strip-icon').exists()).toBe(true)
    expect(strip.get('.g-http-search-bar__strip-text').text()).toBe('展开搜索栏')
    expect(strip.findAll('.g-http-search-bar__grip')).toHaveLength(2)
    // 悬停延时未到时仍保持折叠提示态
    vi.useFakeTimers()
    await root.trigger('mouseenter')
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(true)
    vi.advanceTimersByTime(200)
    await w.vm.$nextTick()
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(false)
  })

  it('折叠态下 hover 靠近展开、远离收起（延时）', async () => {
    vi.useFakeTimers()
    const w = mount(GHttpMessageSearchBar, { global })
    await w.get('[data-testid="search-collapse"]').trigger('click')
    await w.find('.g-http-search-bar').trigger('mouseenter')
    // 未到延时不展开
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(true)
    vi.advanceTimersByTime(200)
    await w.vm.$nextTick()
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
    // 离开收回
    await w.find('.g-http-search-bar').trigger('mouseleave')
    vi.advanceTimersByTime(400)
    await w.vm.$nextTick()
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(true)
  })

  it('展开未固定时鼠标远离收缩；固定后不收起', async () => {
    vi.useFakeTimers()
    const w = mount(GHttpMessageSearchBar, { global })
    // 未固定：离开收缩
    await w.find('.g-http-search-bar').trigger('mouseleave')
    vi.advanceTimersByTime(400)
    await w.vm.$nextTick()
    expect(w.find('[data-testid="search-strip"]').exists()).toBe(true)
    // 展开并固定
    await w.find('[data-testid="search-strip"]').trigger('click')
    await w.get('[data-testid="search-pin"]').trigger('click')
    await w.find('.g-http-search-bar').trigger('mouseleave')
    vi.advanceTimersByTime(1000)
    await w.vm.$nextTick()
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
    expect(w.find('.g-http-search-bar').classes()).toContain('g-http-search-bar--pinned')
  })

  it('touch 设备禁用 hover 展开', async () => {
    vi.useFakeTimers()
    const touch = useExpandableSearchBar({ isTouch: () => true, hoverEnterDelay: 10 })
    touch.collapse()
    touch.onMouseEnter()
    vi.advanceTimersByTime(50)
    expect(touch.expanded.value).toBe(false)
    // 点击仍可展开
    touch.onStripClick()
    expect(touch.expanded.value).toBe(true)
  })
})

describe('GHttpMessageSearchBar 搜索交互', () => {
  it('输入防抖触发 search 事件带默认配置', async () => {
    vi.useFakeTimers()
    const w = mount(GHttpMessageSearchBar, { global, props: { defaults: { caseSensitive: true } } })
    const input = w.get('[data-testid="search-input"]')
    await input.setValue('abc')
    vi.advanceTimersByTime(200)
    const events = w.emitted('search')
    expect(events).toBeTruthy()
    const last = events![events!.length - 1]
    expect(last[0]).toBe('abc')
    expect(last[1]).toMatchObject({ caseSensitive: true, regex: false, wholeWord: false })
  })

  it('齿轮弹层含正则/大小写/全词/自动滚动四项', async () => {
    const w = mount(GHttpMessageSearchBar, { global, attachTo: document.body })
    await w.get('[data-testid="search-settings"]').trigger('click')
    const menu = w.find('[data-testid="search-options-menu"]')
    expect(menu.exists()).toBe(true)
    expect(menu.text()).toContain('正则表达式')
    expect(menu.text()).toContain('区分大小写')
    expect(menu.text()).toContain('全字匹配')
    expect(menu.text()).toContain('自动滚动到匹配位置')
    w.unmount()
  })

  it('匹配计数显示 current/total 与无匹配', async () => {
    const w = mount(GHttpMessageSearchBar, { global, props: { matchCount: 5, activeIndex: 2 } })
    await w.get('[data-testid="search-input"]').setValue('x')
    expect(w.get('[data-testid="match-count"]').text()).toBe('3 / 5')
    await w.setProps({ matchCount: 0, activeIndex: -1 })
    expect(w.get('[data-testid="match-count"]').text()).toContain('无匹配')
  })

  it('上/下匹配按钮与自动滚动开关', async () => {
    const w = mount(GHttpMessageSearchBar, { global, attachTo: document.body })
    await w.get('[data-testid="search-prev"]').trigger('click')
    await w.get('[data-testid="search-next"]').trigger('click')
    expect(w.emitted('prev')).toHaveLength(1)
    expect(w.emitted('next')).toHaveLength(1)
    await w.get('[data-testid="search-settings"]').trigger('click')
    const autoScroll = w.get('[data-testid="opt-auto-scroll"] input')
    await autoScroll.setValue(false)
    expect(w.emitted('update:autoScroll')).toEqual([[false]])
    w.unmount()
  })

  it('openAndFocus 展开并聚焦输入框', async () => {
    const w = mount(GHttpMessageSearchBar, { global, attachTo: document.body })
    await w.get('[data-testid="search-collapse"]').trigger('click')
    await (w.vm as unknown as { openAndFocus: () => Promise<void> }).openAndFocus()
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
    expect(document.activeElement?.tagName).toBe('INPUT')
    w.unmount()
  })

  it('清除按钮清空并重新触发搜索', async () => {
    vi.useFakeTimers()
    const w = mount(GHttpMessageSearchBar, { global })
    await w.get('[data-testid="search-input"]').setValue('abc')
    vi.advanceTimersByTime(200)
    await w.get('[data-testid="search-clear"]').trigger('click')
    const events = w.emitted('search')
    expect(events![events!.length - 1][0]).toBe('')
  })

  it('替换行五个功能按钮全部为图标且无文字，带 hover 提示并在点击时发出对应动作', async () => {
    const w = mount(GHttpMessageSearchBar, { global })
    await w.get('[data-testid="search-input"]').setValue('foo')
    const ids = ['replace-prev', 'replace-next', 'replace-current', 'replace-all-btn', 'replace-scope']
    for (const id of ids) {
      const btn = w.get(`[data-testid="${id}"]`)
      expect(btn.text()).toBe('')
      expect(btn.find('svg').exists()).toBe(true)
      expect(btn.attributes('title')).toBeTruthy()
      expect(btn.attributes('aria-label')).toBeTruthy()
    }
    expect(w.get('[data-testid="replace-prev"]').attributes('title')).toBe('替换上一个')
    expect(w.get('[data-testid="replace-next"]').attributes('title')).toBe('替换下一个')
    expect(w.get('[data-testid="replace-current"]').attributes('title')).toBe('替换当前')
    expect(w.get('[data-testid="replace-all-btn"]').attributes('title')).toBe('全部替换')

    const scopeBtn = w.get('[data-testid="replace-scope"]')
    expect(scopeBtn.attributes('aria-pressed')).toBe('false')
    expect(scopeBtn.attributes('title')).toContain('全文')
    const allSvg = scopeBtn.find('svg').html()
    await scopeBtn.trigger('click')
    expect(scopeBtn.attributes('aria-pressed')).toBe('true')
    expect(scopeBtn.attributes('title')).toContain('选区')
    expect(scopeBtn.find('svg').html()).not.toBe(allSvg)

    await w.get('[data-testid="replace-prev"]').trigger('click')
    await w.get('[data-testid="replace-next"]').trigger('click')
    await w.get('[data-testid="replace-current"]').trigger('click')
    await w.get('[data-testid="replace-all-btn"]').trigger('click')
    const replaces = w.emitted('replace')!
    expect(replaces.map(e => (e[0] as { action: string }).action)).toEqual(['prev', 'next', 'current', 'all'])
  })
})

describe('httpShortcut', () => {
  it('解析 ctrl+f / ctrl+shift+f / meta+k', () => {
    expect(parseShortcut('ctrl+f')).toEqual({ ctrl: true, meta: false, alt: false, shift: false, key: 'f' })
    expect(parseShortcut('ctrl+shift+f')).toMatchObject({ ctrl: true, shift: true, key: 'f' })
    expect(parseShortcut('meta+k')).toMatchObject({ meta: true, key: 'k' })
    expect(parseShortcut('cmd+k')).toMatchObject({ meta: true, key: 'k' })
    expect(parseShortcut('')).toBeNull()
    expect(parseShortcut('ctrl+')).toBeNull()
  })

  it('matchShortcut 精确匹配修饰键', () => {
    const ev = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init)
    expect(matchShortcut(ev({ key: 'f', ctrlKey: true }), 'ctrl+f')).toBe(true)
    expect(matchShortcut(ev({ key: 'f', ctrlKey: true, shiftKey: true }), 'ctrl+f')).toBe(false)
    expect(matchShortcut(ev({ key: 'F', ctrlKey: true }), 'ctrl+f')).toBe(true)
    expect(matchShortcut(ev({ key: 'k', metaKey: true }), 'meta+k')).toBe(true)
    expect(matchShortcut(ev({ key: 'f' }), 'ctrl+f')).toBe(false)
  })
})
