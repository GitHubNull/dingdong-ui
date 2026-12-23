// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { i18n } from '@/i18n'
import entry from '../../../showcase/src/registry/binary-editor'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }
let components: Component[] = []
let codes: string[] = []

beforeAll(async () => {
  components = (await Promise.all(entry.examples.map((example) => example.component()))).map((module) => module.default)
  codes = (await Promise.all(entry.examples.map((example) => example.code()))).map((module) => module.default)
}, 30000)

async function mountExample(index: number) {
  return mount(components[index], { global })
}

function cell(offset: number, region = 'hex') {
  return `[data-offset="${offset}"][data-region="${region}"]`
}

describe('GBinaryEditor 演示教学覆盖', () => {
  it('35 节从基础阅读到宿主接入，按八个连续阶段排列且标题唯一', () => {
    expect(entry.examples).toHaveLength(35)
    expect(new Set(entry.examples.map((example) => example.title)).size).toBe(35)
    expect(new Set(entry.examples.map((example) => example.group)).size).toBe(8)
    entry.examples.forEach((example, index) => {
      expect(example.title.startsWith(`${String(index + 1).padStart(2, '0')} ·`)).toBe(true)
      expect(example.description!.length).toBeGreaterThan(90)
    })
  })

  it.each(entry.examples.map((example, index) => ({ title: example.title, index })))('$title 有独立可运行数据、操作步骤、场景和同源代码', async ({ index }) => {
    const w = await mountExample(index)
    try {
      await flushPromises()
      expect(w.find('[data-testid="g-binary-editor"]').exists()).toBe(true)
      expect(w.findAll('ol > li').length).toBeGreaterThanOrEqual(3)
      expect(w.text()).toContain('使用场景')
      const code = codes[index]
      expect(code).toContain('<GBinaryEditor')
      expect(code).toContain('<ol')
      expect(code).toContain('使用场景')
    } finally {
      w.unmount()
    }
  })

  it('基础阅读节没有写入、校验和、解析或地图干扰', async () => {
    const w = await mountExample(0)
    expect(w.find('[data-testid="binary-btn-fill"]').exists()).toBe(false)
    expect(w.find('[data-testid="binary-btn-checksum"]').exists()).toBe(false)
    expect(w.find('[data-testid="binary-side-panel"]').exists()).toBe(false)
    expect(w.find('[data-testid="binary-minimap"]').exists()).toBe(false)
    expect(w.get(cell(0)).text()).toBe('4D')
    w.unmount()
  })

  it('选区示例按钮选择包含端点的八字节字段', async () => {
    const w = await mountExample(3)
    await w.get('button').trigger('click')
    expect(w.get('[data-testid="status-selection"]').text()).toContain('8 B')
    w.unmount()
  })

  it('Hex 示例 A_ 尚未提交，AB 提交且可撤销', async () => {
    const w = await mountExample(4)
    const root = w.get('[data-testid="g-binary-editor"]')
    await root.trigger('keydown', { key: 'a' })
    expect(w.get(cell(0)).text()).toBe('A_')
    await root.trigger('keydown', { key: 'b' })
    expect(w.get(cell(0)).text()).toBe('AB')
    await w.get('[data-testid="binary-btn-undo"]').trigger('click')
    expect(w.get(cell(0)).text()).toBe('4D')
    w.unmount()
  })

  it('ASCII 示例 Z 覆写为 5A 并同步展示文本', async () => {
    const w = await mountExample(5)
    await w.get(cell(0, 'ascii')).trigger('pointerdown', { button: 0 })
    await w.get('[data-testid="g-binary-editor"]').trigger('keydown', { key: 'Z' })
    expect(w.get(cell(0)).text()).toBe('5A')
    expect(w.text()).toContain('Zello')
    w.unmount()
  })

  it('Hex 搜索示例真实命中两个范围且第一次跨行', async () => {
    const w = await mountExample(12)
    await w.get('button').trigger('click')
    await flushPromises()
    expect(w.get('[data-testid="binary-search-count"]').text()).toBe('1 / 2')
    expect(w.get(cell(6)).classes()).toContain('g-binary-editor__byte--selected')
    expect(w.get(cell(9)).classes()).toContain('g-binary-editor__byte--selected')
    w.unmount()
  })

  it('字节序示例的数字与讲解一致且原字节未改变', async () => {
    const w = await mountExample(18)
    expect(w.get('[data-testid="inspector-row-uint16"]').text()).toContain('13330')
    await w.get('[data-testid="inspector-endian-be"]').trigger('click')
    expect(w.get('[data-testid="inspector-row-uint16"]').text()).toContain('4660')
    expect(w.get(cell(0)).text()).toBe('12')
    w.unmount()
  })

  it('事件示例的快照与宿主替换按钮能实际调用', async () => {
    const w = await mountExample(33)
    const buttons = w.findAll('button')
    await buttons[0].trigger('click')
    expect(w.text()).toContain('快照：4D 5A 90 00 01 02 03 04')
    await buttons[1].trigger('click')
    expect(w.get(cell(0)).text()).toBe('12')
    await buttons[0].trigger('click')
    expect(w.text()).toContain('快照：12 34 56 78')
    w.unmount()
  })

  it('空态节能载入数据并清空，不伪装成加载器', async () => {
    const w = await mountExample(32)
    expect(w.get('[data-testid="binary-empty"]').text()).toContain('请先选择')
    const buttons = w.findAll('button')
    await buttons[0].trigger('click')
    expect(w.find('[data-testid="binary-empty"]').exists()).toBe(false)
    expect(w.get(cell(0)).text()).toBe('4D')
    await buttons[1].trigger('click')
    expect(w.find('[data-testid="binary-empty"]').exists()).toBe(true)
    w.unmount()
  })
})
