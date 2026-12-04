import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import GCard from '../../src/components/ui/display/GCard.vue'
import GPanel from '../../src/components/ui/display/GPanel.vue'
import GAccordion from '../../src/components/ui/display/GAccordion.vue'
import GAvatar from '../../src/components/ui/display/GAvatar.vue'
import GEmpty from '../../src/components/ui/display/GEmpty.vue'
import GProgress from '../../src/components/ui/display/GProgress.vue'
import GSkeleton from '../../src/components/ui/display/GSkeleton.vue'
import GToolbar from '../../src/components/ui/display/GToolbar.vue'
import GStatusBar from '../../src/components/ui/display/GStatusBar.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const global = { plugins: [createI18n({ legacy: false, locale: 'zh', messages: { zh: { ui: { empty: { default: '暂无数据' }, panel: { expand: '展开', collapse: '收起' } } } } })] }

describe('display semantic regressions', () => {
  it('uses Card size classes and bodyPadding=false, including the default size', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const card = mount(GCard, { props: { size, bodyPadding: false } })
      expect(card.classes()).toContain(`g-card--${size}`)
      expect(card.find('.g-card__body').classes()).toContain('g-card__body--flush')
    }
  })

  it('renders the Card extra slot even without a title', () => {
    const card = mount(GCard, { slots: { extra: '<button>操作</button>' } })
    expect(card.find('button').exists()).toBe(true)
  })

  it('does not toggle a Panel when an actions slot button is clicked', async () => {
    const panel = mount(GPanel, { global, props: { collapsible: true }, slots: { actions: '<button>操作</button>' } })
    await panel.find('.g-panel__actions button').trigger('click')
    expect(panel.emitted('toggle')).toBeUndefined()
    await panel.find('.g-panel__toggle').trigger('click')
    expect(panel.emitted('toggle')).toEqual([[true]])
  })

  it('Accordion supports keyboard activation, disabled items and real icons', async () => {
    const accordion = mount(GAccordion, { props: { items: [{ key: 0, title: '首项' }, { key: 1, title: '禁用', disabled: true }] } })
    const headers = accordion.findAll('.g-accordion__header')
    await headers[0].trigger('keydown', { key: 'Enter' })
    expect(accordion.emitted('change')).toEqual([[ [0] ]])
    expect(headers[0].attributes('aria-expanded')).toBe('true')
    await headers[1].trigger('keydown', { key: ' ' })
    expect(accordion.emitted('change')).toHaveLength(1)
    expect(accordion.find('.g-accordion__arrow').element.tagName.toLowerCase()).toBe('svg')
  })

  it('renders Panel actions without a header and keeps its toggle out of form submission', async () => {
    const panel = mount(GPanel, { global, slots: { actions: '<button type="button">操作</button>' } })
    expect(panel.find('.g-panel__actions').exists()).toBe(true)
    await panel.setProps({ collapsible: true })
    const toggle = panel.get('.g-panel__toggle')
    expect(toggle.attributes('type')).toBe('button')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('preserves Accordion DOM identity for a zero key when reordered', async () => {
    const items = [{ key: 'a', title: 'A' }, { key: 0, title: '零' }]
    const accordion = mount(GAccordion, { props: { items } })
    const zero = accordion.findAll('.g-accordion__item')[1].element
    await accordion.setProps({ items: [items[1], items[0]] })
    expect(accordion.findAll('.g-accordion__item')[0].element).toBe(zero)
  })

  it('retries an Avatar after its src changes following an error', async () => {
    const avatar = mount(GAvatar, { props: { src: '/broken.png', text: '用户' } })
    await avatar.find('img').trigger('error')
    expect(avatar.find('img').exists()).toBe(false)
    await avatar.setProps({ src: '/new.png' })
    expect(avatar.find('img').attributes('src')).toBe('/new.png')
  })

  it('applies Avatar gap to the text box', () => {
    const avatar = mount(GAvatar, { props: { text: '中文', gap: 0 } })
    expect(avatar.find('.g-avatar__text').attributes('style')).toContain('padding-left: 0px')
    expect(avatar.find('.g-avatar__text').attributes('style')).toContain('padding-right: 0px')
  })

  it('allows an explicit empty Empty description', () => {
    expect(mount(GEmpty, { global, props: { description: '' } }).find('.g-empty__description').exists()).toBe(false)
    expect(mount(GEmpty, { global }).text()).toContain('暂无数据')
  })

  it('applies Progress strokeWidth as a real dimension and supports zero', () => {
    for (const width of [0, 5, 13]) {
      const progress = mount(GProgress, { props: { percent: 50, strokeWidth: width } })
      expect(progress.find('.g-progress__track').attributes('style')).toContain(`height: ${width}px`)
    }
  })

  it('uses Progress size when no strokeWidth is supplied and clamps its semantics', () => {
    const progress = mount(GProgress, { props: { percent: 150, size: 'large' } })
    expect(progress.find('.g-progress__track').attributes('style')).toContain('height: 12px')
    expect(progress.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('100')
    expect(progress.text()).toBe('100%')
  })

  it('renders content instead of the skeleton when loading=false', () => {
    const skeleton = mount(GSkeleton, { props: { loading: false }, slots: { default: '<p>加载完毕</p>' } })
    expect(skeleton.find('.g-skeleton__line').exists()).toBe(false)
    expect(skeleton.text()).toBe('加载完毕')
  })

  it('honours skeleton title width and zero paragraph rows', () => {
    const skeleton = mount(GSkeleton, { props: { title: { width: '70%' }, paragraph: { rows: 0 } } })
    expect(skeleton.find('.g-skeleton__line--title').attributes('style')).toContain('width: 70%')
    expect(skeleton.findAll('.g-skeleton__paragraph .g-skeleton__line')).toHaveLength(0)
  })

  it('honours explicit zero gaps in Toolbar and StatusBar', () => {
    expect(mount(GToolbar, { props: { gap: 0 } }).attributes('style')).toContain('gap: 0px')
    expect(mount(GStatusBar, { props: { gap: 0 } }).attributes('style')).toContain('gap: 0px')
  })
})
