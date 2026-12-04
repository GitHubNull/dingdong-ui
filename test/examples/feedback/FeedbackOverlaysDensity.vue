<script setup lang="ts">
import { defineComponent, h, onMounted, onUnmounted, ref } from 'vue'
import GModal from '../../../src/components/ui/feedback/GModal.vue'
import GConfirm from '../../../src/components/ui/feedback/GConfirm.vue'
import GDropdown from '../../../src/components/ui/feedback/GDropdown.vue'
import GDropdownItem from '../../../src/components/ui/feedback/GDropdownItem.vue'
import GTooltip from '../../../src/components/ui/feedback/GTooltip.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import GInput from '../../../src/components/ui/basic/GInput.vue'
import { useDensity } from '../../../src/composables/useDensity'
import type { ContainerDensity, ControlDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const containerDensity = ref<ContainerDensity>()
const controlDensity = ref<ControlDensity>()
useDensity(() => containerDensity.value, 'container', 'feedback-overlays-density-example')
const modalOpen = ref(false)
const confirmOpen = ref(false)
const destroy = ref(false)
const opens = ref(0)
const closes = ref(0)
const mounts = ref(0)
const unmounts = ref(0)
const confirmed = ref(0)
const dropdownVisible = ref(false)
const action = ref('尚未选择菜单项')
// 必须把草稿放在真实子组件内；父级 ref 无法证明 destroyOnClose 的销毁语义。
const ModalDraft = defineComponent({
  name: 'DensityModalDraft',
  setup() {
    const draft = ref('关闭再打开，观察这段草稿是否保留')
    const count = ref(0)
    onMounted(() => mounts.value++)
    onUnmounted(() => unmounts.value++)
    return () => h('div', { class: 'density-demo__draft' }, [
      h(GInput, { label: '弹窗子组件私有草稿', modelValue: draft.value, density: controlDensity.value,
        'onUpdate:modelValue': (value: string) => { draft.value = value } }),
      h(GButton, { density: controlDensity.value, onClick: () => count.value++ }, () => `子组件计数：${count.value}`)
    ])
  }
})
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>弹层容器
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>Tooltip / 菜单项 / 内部控件
        <select v-model="controlDensity" data-density-select="control">
          <option :value="undefined">未设置（继承；无继承时旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label><input v-model="destroy" type="checkbox" :disabled="modalOpen">关闭时销毁 destroyOnClose</label>
    </div>
    <div class="density-demo__selectors">
      <GButton :density="controlDensity" @click="modalOpen = true">打开 GModal</GButton>
      <GButton :density="controlDensity" variant="secondary" @click="confirmOpen = true">打开 GConfirm</GButton>
      <GDropdown data-density-target="GDropdown" :density="containerDensity" @visible-change="dropdownVisible = $event">
        <template #trigger><GButton :density="controlDensity" variant="secondary">展开 GDropdown</GButton></template>
        <GDropdownItem data-density-target="GDropdownItem" :density="controlDensity" icon="check" @click="action = '已选择：应用设置'">应用设置</GDropdownItem>
        <GDropdownItem :density="controlDensity" divided @click="action = '已选择：恢复草稿'">恢复草稿</GDropdownItem>
        <GDropdownItem :density="controlDensity" disabled>禁用选项</GDropdownItem>
      </GDropdown>
      <GTooltip data-density-target="GTooltip" :density="controlDensity" trigger="click" content="弹层继承 Vue 上下文，而不是依赖 Teleport 后的 DOM 祖先。" placement="bottom" :delay="0">
        <GButton :density="controlDensity" variant="secondary">点击切换 GTooltip</GButton>
      </GTooltip>
    </div>
    <output aria-live="polite">Modal open / close：{{ opens }} / {{ closes }}；子组件挂载 / 卸载：{{ mounts }} / {{ unmounts }}</output>
    <output>确认执行：{{ confirmed }} 次；下拉菜单：{{ dropdownVisible ? '展开' : '收起' }}；{{ action }}</output>
    <p>先修改草稿、增加子计数后关闭再打开；分别测试保留与销毁。弹层真实定位：.g-modal、.g-confirm__dialog、.g-tooltip__popup。</p>
    <GModal v-model="modalOpen" data-density-target="GModal" :density="containerDensity" title="GModal · 密度与关闭生命周期" :destroy-on-close="destroy" @open="opens++" @close="closes++">
      <div class="density-demo__selectors">
        <label>实时切换弹窗密度
          <select v-model="containerDensity" data-density-select="modal-container">
            <option :value="undefined">未设置（旧外观）</option>
            <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
          </select>
        </label>
      </div>
      <ModalDraft />
      <p>destroyOnClose：{{ destroy }}；已打开 {{ opens }} 次。</p>
      <template #footer><GButton :density="controlDensity" @click="modalOpen = false">关闭并观察状态</GButton></template>
    </GModal>
    <GConfirm v-model="confirmOpen" data-density-target="GConfirm" :density="containerDensity" title="确认应用设置？" confirm-text="确认应用" cancel-text="取消" @confirm="confirmed++">
      <p>仅增加本地确认计数，不执行外部操作。</p>
      <label>实时切换确认框密度
        <select v-model="containerDensity" data-density-select="confirm-container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
    </GConfirm>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 16px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 12px; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__draft { display: grid; gap: 12px; }
p { color: #64748b; margin: 12px 0; }
output { overflow-wrap: anywhere; }
</style>
