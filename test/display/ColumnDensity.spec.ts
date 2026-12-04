// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, inject, nextTick, ref } from 'vue'
import GColumn from '@/components/ui/display/GColumn.vue'
import GColumnGroup from '@/components/ui/display/GColumnGroup.vue'
import GRow from '@/components/ui/display/GRow.vue'
import GButton from '@/components/ui/basic/GButton.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { DENSITY_KEY } from '@/composables/useDensity'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const Probe = defineComponent({
  setup() {
    const level = inject(DENSITY_KEY)
    return () => h('button', { class: 'probe', 'data-density': level?.value ?? 'legacy' }, 'Action')
  }
})

describe('列密度实际渲染与槽桥', () => {
  it('真实 Button 在动态列的 frozen/body/editor/filter/footer 槽继承且显式覆盖，注册不循环', async () => {
    const active = ref(true)
    const density = ref('compact')
    const errors = vi.spyOn(console, 'error')
    const warnings = vi.spyOn(console, 'warn')
    const buttons = () => [h(GButton, {}, () => 'Inherited'), h(GButton, { density: 'xl' }, () => 'Local')]
    const Host = defineComponent({ setup: () => () => h(GDataTable, {
      value: [{ id: 1, name: 'A' }], dataKey: 'id', density: 'loose', editMode: 'cell', filterDisplay: 'row',
      frozenValue: [{ id: 0, name: 'Frozen' }]
    }, { default: () => active.value ? [h(GColumn, {
      field: 'name', density: density.value, frozen: true, style: { width: '200px' }, footer: 'Total'
    }, { header: buttons, body: buttons, editor: buttons, filter: buttons, footer: buttons })] : [] }) })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    const check = (level: string) => {
      const buttons = wrapper.findAll('.g-button')
      expect(buttons.length).toBeGreaterThanOrEqual(8)
      for (let i = 0; i < buttons.length; i += 2) {
        expect(buttons[i].attributes('data-density')).toBe(level)
        expect(buttons[i + 1].attributes('data-density')).toBe('xl')
      }
    }
    check('sm')
    await wrapper.findAll('tbody .g-datatable__cell')[1].trigger('click')
    check('sm')
    density.value = 'tight'
    await nextTick(); await nextTick()
    check('xxs')
    active.value = false
    await nextTick(); await nextTick()
    expect(wrapper.findAll('.g-button')).toHaveLength(0)
    active.value = true
    await nextTick(); await nextTick()
    check('xxs')
    expect([...errors.mock.calls, ...warnings.mock.calls].flat().join(' ')).not.toMatch(/recursive|Extraneous/)
    wrapper.unmount()
    errors.mockRestore(); warnings.mockRestore()
  })
  it.each([GDataTable, GTreeTable])('五档实际头体筛选单元格与局部覆盖，移除后恢复旧分支 (%#)', async Table => {
    const wrapper = mount(Table as any, {
      props: { value: [{ key: 'a', name: 'A' }], filterDisplay: 'row' },
      slots: { default: () => [
        h(GColumn, { field: 'name', header: 'Name', footer: 'Total' }, { body: () => h(Probe) }),
        h(GColumn, { field: 'name', density: 'tight', bodyStyle: { padding: '3px 7px' } }, { body: () => h(Probe) })
      ] },
      global: { plugins: [i18n] }
    })
    const densities = ['tight', 'compact', 'normal', 'relaxed', 'loose']
    const paddings = ['2px 4px', '4px 8px', '12px 16px', '16px 24px', '24px 32px']
    const levels = ['xxs', 'sm', 'md', 'lg', 'xxl']
    for (let i = 0; i < densities.length; i++) {
      await wrapper.setProps({ density: densities[i] })
      const cells = wrapper.findAll('tbody td')
      expect((cells[0].element as HTMLElement).style.padding).toBe(paddings[i])
      expect(cells[0].find('.probe').attributes('data-density')).toBe(levels[i])
      expect((cells[1].element as HTMLElement).style.padding).toBe('3px 7px')
      expect(cells[1].find('.probe').attributes('data-density')).toBe('xxs')
      expect((wrapper.find('thead th').element as HTMLElement).style.padding).toBe(paddings[i])
      expect((wrapper.find('thead tr:last-child th').element as HTMLElement).style.padding).toBe(paddings[i])
    }
    await wrapper.setProps({ density: undefined })
    expect((wrapper.find('tbody td').element as HTMLElement).style.padding).toBe('')
    expect(wrapper.find('tbody .probe').attributes('data-density')).toBe('legacy')
    wrapper.unmount()
  })
  it('Column > Row > Group > Table 动态覆盖并恢复继承，不因内联对象重复更新', async () => {
    const column = ref<string | undefined>('tight')
    const row = ref<string | undefined>('compact')
    const group = ref<string | undefined>('relaxed')
    const Host = defineComponent({
      setup: () => () => h(GDataTable, { value: [{ name: 'A' }], density: 'loose' }, {
        default: () => [
          h(GColumnGroup, { density: group.value as any }, { default: () => [
            h(GRow, { density: row.value as any }, { default: () => [
              h(GColumn, { header: 'Grouped', density: column.value, style: { width: '100px' } }, { header: () => h(Probe) })
            ] })
          ] }),
          h(GColumn, { field: 'name', footer: 'Total' }, { body: () => h(Probe), footer: () => h(Probe) })
        ]
      })
    })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    const check = (level: string, padding: string) => {
      const th = wrapper.find('thead th')
      expect(th.find('.probe').attributes('data-density')).toBe(level)
      expect((th.element as HTMLElement).style.padding).toBe(padding)
    }
    check('xxs', '2px 4px')
    column.value = undefined
    await nextTick(); await nextTick()
    check('sm', '4px 8px')
    row.value = undefined
    await nextTick(); await nextTick()
    check('lg', '16px 24px')
    group.value = undefined
    await nextTick(); await nextTick()
    check('xxl', '24px 32px')
    expect(wrapper.find('tbody .probe').attributes('data-density')).toBe('xxl')
    expect(wrapper.find('tfoot .probe').attributes('data-density')).toBe('xxl')
    wrapper.unmount()
  })
})
