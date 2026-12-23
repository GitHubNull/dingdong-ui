import { defineComponent, h, type VNode } from 'vue'

function glyph(name: string, shapes: () => VNode[]) {
  return defineComponent({
    name,
    props: { size: { type: [Number, String], default: 13 } },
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

export const HttpScopeAllIcon = glyph('HttpScopeAllIcon', () => [
  h('rect', { x: 3.5, y: 4, width: 17, height: 16, rx: 2.5 }),
  h('path', { d: 'M7.5 9.5h9M7.5 14.5h5.5' })
])

export const HttpScopeSelectionIcon = glyph('HttpScopeSelectionIcon', () => [
  h('path', {
    d: 'M9 4H5.5A1.5 1.5 0 0 0 4 5.5V9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15M15 20h3.5a1.5 1.5 0 0 0 1.5-1.5V15'
  }),
  h('rect', { x: 7, y: 9.5, width: 10, height: 5, rx: 1, fill: 'currentColor', stroke: 'none' })
])

export const HttpReplacePrevIcon = glyph('HttpReplacePrevIcon', () => [
  h('path', { d: 'M3.5 9.5H9M3.5 14.5H9' }),
  h('path', { d: 'M16.5 20V5M11.8 9.7l4.7-4.7 4.7 4.7' })
])

export const HttpReplaceNextIcon = glyph('HttpReplaceNextIcon', () => [
  h('path', { d: 'M3.5 9.5H9M3.5 14.5H9' }),
  h('path', { d: 'M16.5 4v15M11.8 14.3l4.7 4.7 4.7-4.7' })
])

export const HttpReplaceCurrentIcon = glyph('HttpReplaceCurrentIcon', () => [
  h('path', { d: 'M3.5 9.5H9M3.5 14.5H9' }),
  h('circle', { cx: 16.5, cy: 12, r: 4.8 }),
  h('circle', { cx: 16.5, cy: 12, r: 1.3, fill: 'currentColor', stroke: 'none' })
])

export const HttpReplaceAllIcon = glyph('HttpReplaceAllIcon', () => [
  h('path', { d: 'M3 6.5h5.5M3 12h5.5M3 17.5h5.5' }),
  h('path', {
    d: 'M12 9h8.5M17.8 6.5L20.5 9l-2.7 2.5M20.5 15H12M14.7 12.5L12 15l2.7 2.5'
  })
])
