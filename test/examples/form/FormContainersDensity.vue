<script setup lang="ts">
import { reactive, ref } from 'vue'
import GForm from '../../../src/components/ui/form/GForm.vue'
import GFormItem from '../../../src/components/ui/form/GFormItem.vue'
import GFieldset from '../../../src/components/ui/form/GFieldset.vue'
import GValidation from '../../../src/components/ui/form/GValidation.vue'
import GInput from '../../../src/components/ui/basic/GInput.vue'
import GButton from '../../../src/components/ui/basic/GButton.vue'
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
const model = reactive({ name: '', note: '' })
const disabled = ref(false)
const labelPosition = ref<'top' | 'left' | 'right'>('top')
const result = ref('填写名称后提交；清空并离焦可触发必填校验。')
const rules = { name: [{ required: true, message: '请填写名称', trigger: 'blur' as const }] }
const validated = ref('')
const validationResult = ref('尚未校验')
const trigger = ref<'blur' | 'change' | 'input' | 'manual'>('blur')
const validationRef = ref<InstanceType<typeof GValidation>>()
function inputText(event: Event) { return (event.target as HTMLInputElement).value }
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>表单容器
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>内部控件覆盖
        <select v-model="controlDensity" data-density-select="control">
          <option :value="undefined">未设置（继承；无继承时旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>标签位置
        <select v-model="labelPosition"><option value="top">顶部</option><option value="left">左对齐</option><option value="right">右对齐</option></select>
      </label>
      <label><input v-model="disabled" type="checkbox">禁用表单</label>
    </div>
    <GForm data-density-target="GForm" :density="containerDensity" :model="model" :rules="rules" :label-position="labelPosition" :disabled="disabled" @submit="result = `提交成功：${model.name}`" @validation-error="result = '提交失败：请检查必填字段'">
      <GFieldset data-density-target="GFieldset" :density="containerDensity" legend="GFieldset · 项目设置" description="切换容器密度时，表单项与内部控件自动响应。" help="普通文字字号不随 density 改变。" variant="bordered">
        <GFormItem data-density-target="GFormItem" :density="containerDensity" name="name" label="项目名称" required help="使用 inputId 将真实输入与标签关联。">
          <template #default="{ inputId, disabled: fieldDisabled }">
            <input :id="inputId" v-model="model.name" class="density-demo__native-input" :disabled="fieldDisabled" placeholder="例如：演示项目">
          </template>
        </GFormItem>
        <GFormItem label="项目备注" name="note">
          <GInput v-model="model.note" :density="controlDensity" label="备注输入" placeholder="此控件继承容器，也可单独覆盖" />
        </GFormItem>
        <button type="submit" class="density-demo__native-button">校验并提交表单</button>
      </GFieldset>
    </GForm>
    <output aria-live="polite">{{ result }}</output>
    <section class="density-demo__validation">
      <label>GValidation 触发方式
        <select v-model="trigger"><option value="blur">离焦 blur</option><option value="change">变更 change</option><option value="input">输入 input</option><option value="manual">手动 manual</option></select>
      </label>
      <GValidation ref="validationRef" v-model="validated" data-density-target="GValidation" :density="containerDensity" label="GValidation · 至少两个字符" required :rules="[{ required: true, message: '内容不能为空' }, { minLength: 2, message: '至少输入两个字符' }]" :validate-trigger="trigger" show-success success-message="校验通过" help="value / updateValue / inputId 均来自真实作用域槽。" @validation-change="(valid, message) => validationResult = valid ? '通过' : (message || '未通过')">
        <template #default="{ value, updateValue, inputId, error }">
          <input :id="inputId" class="density-demo__native-input" :value="value" :aria-invalid="error || undefined" placeholder="输入后离焦" @input="updateValue(inputText($event))">
        </template>
      </GValidation>
      <div class="density-demo__selectors">
        <GButton :density="controlDensity" @click="validationRef?.validate()">手动校验</GButton>
        <GButton :density="controlDensity" variant="secondary" @click="validated = ''; validationRef?.reset(); validationResult = '已重置'">清空并重置</GButton>
      </div>
      <output aria-live="polite">双向值：{{ validated || '（空）' }}；校验状态：{{ validationResult }}</output>
    </section>
  </div>
</template>

<style scoped>
.density-demo, .density-demo__validation { display: grid; gap: 16px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__native-input { box-sizing: border-box; width: 100%; min-width: 0; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; }
.density-demo__native-button { padding: 8px 12px; border: 1px solid #94a3b8; border-radius: 6px; }
output { overflow-wrap: anywhere; color: #475569; }
</style>
