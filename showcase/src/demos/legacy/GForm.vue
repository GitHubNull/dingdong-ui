<template>
  <div class="grid max-w-xl gap-6">
    <GForm
      ref="formRef"
      :model="model"
      :rules="rules"
      label-position="top"
      @submit="handleSubmit"
      @validation-error="handleValidationError"
    >
      <GFormItem :label="t('名称', 'Name')" name="name" required>
        <GInput v-model="model.name" :placeholder="t('例如：本地代理', 'e.g. Local proxy')" />
      </GFormItem>

      <GFormItem
        :label="t('邮箱', 'Email')"
        name="email"
        required
        :help="t('用于接收导出通知。', 'Used for export notifications.')"
      >
        <GInput v-model="model.email" placeholder="name@example.com" />
      </GFormItem>

      <GFormItem
        :label="t('端口', 'Port')"
        name="port"
        :help="t('留空时使用默认端口 8080。', 'Leave empty to use port 8080.')"
      >
        <GInput v-model="model.port" placeholder="1 - 65535" />
      </GFormItem>

      <div class="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        >
          {{ t('提交表单', 'Submit form') }}
        </button>
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          @click="resetForm"
        >
          {{ t('重置', 'Reset') }}
        </button>
        <span class="text-xs text-gray-400">{{ t('原生 submit 触发校验', 'Native submit triggers validation') }}</span>
      </div>
    </GForm>

    <div
      v-if="submitted"
      class="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
    >
      <p class="font-medium">{{ t('校验通过，已触发 submit', 'Validated and submit emitted') }}</p>
      <pre class="mt-2 overflow-x-auto font-mono text-xs text-green-800">{{ submittedJson }}</pre>
    </div>
    <div
      v-else-if="lastErrorCount > 0"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ t(`校验未通过，共 ${lastErrorCount} 项待修正`, `Validation failed: ${lastErrorCount} field(s) need attention`) }}
    </div>
    <p v-else class="text-sm text-gray-500">
      {{ t('填写后点击「提交表单」，查看 rules 的校验与 submit 事件。', 'Fill the form and submit to see rules validation and the submit event.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GForm, GFormItem } from '../../../../src/components/ui/form/index.ts'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const formRef = ref<{ clearValidation: () => void } | null>(null)
const model = reactive({ name: '', email: '', port: '' })
const submitted = ref<Record<string, string> | null>(null)
const lastErrorCount = ref(0)

const rules = computed(() => ({
  name: [
    { required: true, message: t('请输入名称', 'Name is required') },
    { min: 2, message: t('名称至少 2 个字符', 'Name must be at least 2 characters') }
  ],
  email: [
    { required: true, message: t('请输入邮箱', 'Email is required') },
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('邮箱格式不正确', 'Invalid email format') }
  ],
  port: [
    {
      validator: (value: string) => {
        if (!value.trim()) return true
        const port = Number(value)
        return (
          (Number.isInteger(port) && port >= 1 && port <= 65535) ||
          t('端口需为 1-65535 的整数', 'Port must be an integer between 1 and 65535')
        )
      }
    }
  ]
}))

const submittedJson = computed(() => JSON.stringify(submitted.value, null, 2))

function handleSubmit(values: Record<string, string>): void {
  submitted.value = { ...values }
  lastErrorCount.value = 0
}

function handleValidationError(errors: Record<string, string>): void {
  submitted.value = null
  lastErrorCount.value = Object.keys(errors).length
}

function resetForm(): void {
  model.name = ''
  model.email = ''
  model.port = ''
  submitted.value = null
  lastErrorCount.value = 0
  formRef.value?.clearValidation()
}

watch(model, () => {
  submitted.value = null
})
</script>
