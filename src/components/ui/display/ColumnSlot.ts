/**
 * 列插槽桥：以组件形式调用 GColumn 登记的作用域插槽。
 */
import { computed, defineComponent, inject, provide, type PropType, type Slot } from 'vue'
import { DENSITY_KEY } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

export default defineComponent({
  name: 'GColumnSlot',
  props: {
    density: String as PropType<ControlDensity>,
    slot: { type: Function as PropType<Slot>, required: true },
    scope: { type: Object as PropType<Record<string, any>>, default: () => ({}) }
  },
  setup(props) {
    const inherited = inject(DENSITY_KEY, computed(() => undefined))
    provide(DENSITY_KEY, computed(() => props.density ?? inherited.value))
    return () => props.slot(props.scope)
  }
})
