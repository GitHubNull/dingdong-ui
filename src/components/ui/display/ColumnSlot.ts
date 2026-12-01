/**
 * 列插槽桥：以组件形式调用 GColumn 登记的作用域插槽。
 */
import { defineComponent, type PropType, type Slot } from 'vue'

export default defineComponent({
  name: 'GColumnSlot',
  props: {
    slot: { type: Function as PropType<Slot>, required: true },
    scope: { type: Object as PropType<Record<string, any>>, default: () => ({}) }
  },
  setup(props) {
    return () => props.slot(props.scope)
  }
})
