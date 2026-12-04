<script setup lang="ts">
import { ref } from 'vue'
import GAlert from '../../../src/components/ui/feedback/GAlert.vue'
import GMessage from '../../../src/components/ui/feedback/GMessage.vue'
import GLoading from '../../../src/components/ui/feedback/GLoading.vue'
import GSpinner from '../../../src/components/ui/feedback/GSpinner.vue'
import GToast from '../../../src/components/ui/feedback/GToast.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
import type { ControlDensity } from '../../../src/components/ui/types/density'

const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const density = ref<ControlDensity>()
const alertVisible = ref(true)
const loadingVisible = ref(false)
const messageRef = ref<InstanceType<typeof GMessage>>()
const toastRef = ref<InstanceType<typeof GToast>>()
</script>

<template>
  <div class="density-demo">
    <label>反馈功能组件密度（七档）
      <select v-model="density" data-density-select="control">
        <option :value="undefined">未设置（旧外观）</option>
        <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
      </select>
    </label>

    <section>
      <h3>GAlert · 警告条</h3>
      <GAlert v-if="alertVisible" data-density-target="GAlert" v-model="alertVisible" :density="density"
        type="warning" title="证书即将到期" description="请在 7 天内更新目标站点的证书配置。" closable />
      <GButton v-else size="sm" variant="secondary" @click="alertVisible = true">重新打开警告</GButton>
    </section>

    <section>
      <h3>GSpinner · 加载指示（纯几何档位）</h3>
      <div class="density-demo__row">
        <GSpinner data-density-target="GSpinner" :density="density" type="circle" />
        <GSpinner data-density-target="GSpinner" :density="density" type="dots" color="#7c3aed" />
      </div>
    </section>

    <section>
      <h3>GLoading / GMessage / GToast · 浮层继承触发上下文</h3>
      <div class="density-demo__row">
        <GButton size="sm" @click="loadingVisible = true; setTimeout(() => loadingVisible = false, 1200)">短暂加载</GButton>
        <GButton size="sm" variant="secondary" @click="messageRef?.success('保存成功', { duration: 2000 })">弹出 Message</GButton>
        <GButton size="sm" variant="secondary" @click="toastRef?.info('后台任务已开始', { duration: 2000 })">弹出 Toast</GButton>
      </div>
      <GLoading data-density-target="GLoading" v-model="loadingVisible" :density="density" text="正在扫描…" overlay />
      <GMessage ref="messageRef" data-density-target="GMessage" :density="density" />
      <GToast ref="toastRef" data-density-target="GToast" :density="density" />
    </section>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
.density-demo__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
section { display: grid; gap: 8px; min-width: 0; }
h3 { margin: 0; font-size: 13px; font-weight: 600; color: #334155; }
label { display: flex; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
</style>
