import { defineComponent, h, type VNode } from 'vue'

function glyph(name: string, shapes: () => VNode[]) {
  return defineComponent({
    name,
    props: { size: { type: [Number, String], default: 15 } },
    setup(props) {
      return () =>
        h(
          'svg',
          {
            width: props.size,
            height: props.size,
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': 2,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'aria-hidden': 'true',
            focusable: 'false'
          },
          shapes()
        )
    }
  })
}

export const HttpScopeCurrentIcon = glyph('HttpScopeCurrentIcon', () => [
  h('rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }),
  h('path', { d: 'M8 12c1.3-2 2.7-3 4-3s2.7 1 4 3c-1.3 2-2.7 3-4 3s-2.7-1-4-3z' }),
  h('circle', { cx: 12, cy: 12, r: 1.3, fill: 'currentColor', stroke: 'none' })
])

export const HttpScopeRequestIcon = glyph('HttpScopeRequestIcon', () => [
  h('rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 2 }),
  h('path', { d: 'M8.5 15.5l7-7M11 8.5h4.5V13' })
])

export const HttpScopeResponseIcon = glyph('HttpScopeResponseIcon', () => [
  h('rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 2 }),
  h('path', { d: 'M15.5 8.5l-7 7M13 15.5H8.5V11' })
])

export const HttpScopeHorizontalIcon = glyph('HttpScopeHorizontalIcon', () => [
  h('rect', { x: 3, y: 4.5, width: 7.5, height: 15, rx: 1.5 }),
  h('rect', { x: 13.5, y: 4.5, width: 7.5, height: 15, rx: 1.5 })
])

export const HttpScopeVerticalIcon = glyph('HttpScopeVerticalIcon', () => [
  h('rect', { x: 4.5, y: 3, width: 15, height: 7.5, rx: 1.5 }),
  h('rect', { x: 4.5, y: 13.5, width: 15, height: 7.5, rx: 1.5 })
])

export const HttpScopeScrollIcon = glyph('HttpScopeScrollIcon', () => [
  h('rect', { x: 7, y: 2.5, width: 10, height: 19, rx: 2 }),
  h('path', { d: 'M12 7v9M9.8 13.8L12 16l2.2-2.2' })
])
