<template>
  <div class="space-y-2">
    <GForm
      :model="form"
      :rules="rules"
      class="max-w-xl"
      @submit="onSubmit"
      @validation-error="onValidationError"
    >
      <GValidation
        ref="validationRef"
        :model-value="form.tags"
        :label="t('标签', 'Tags')"
        :rules="tagRules"
        required
        :help="t('至少添加一个标签后才能提交。', 'Add at least one tag before submitting.')"
        show-success
        :success-message="t('校验通过', 'Validation passed')"
        validate-trigger="change"
      >
        <GInputTags
          v-model="form.tags"
          input-id="it-forms-tags"
          fluid
          :placeholder="t('添加标签', 'Add a tag')"
          :aria-label="t('表单标签输入', 'Form tag input')"
        />
      </GValidation>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          {{ t('提交', 'Submit') }}
        </button>
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          @click="addSample"
        >
          {{ t('添加示例标签', 'Add sample tag') }}
        </button>
        <span class="text-xs text-gray-400">{{ t('提交触发 GForm 校验', 'Submit triggers GForm validation') }}</span>
      </div>
    </GForm>
    <div
      v-if="submitted"
      class="max-w-xl rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
    >
      {{ t('校验通过，已提交：', 'Validated and submitted: ') }}{{ submitted.join(' / ') }}
    </div>
    <div
      v-else-if="errorCount > 0"
      class="max-w-xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ t(`校验未通过，${errorCount} 项待修正`, `Validation failed: ${errorCount} field(s) need attention`) }}
    </div>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Forms 节：官方用 Form + zod resolver + Message；本库用 GForm rules + GValidation 包裹 GInputTags，展示必填校验与提交结果。', 'Official Forms: Form + zod resolver + Message; this demo wraps GInputTags with GForm rules and GValidation to show required validation and the submit result.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GForm, GInputTags, GValidation } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const form = reactive<{ tags: string[] }>({ tags: [] })
const submitted = ref<string[] | null>(null)
const errorCount = ref(0)
const validationRef = ref<{ validate: () => Promise<boolean> } | null>(null)

const rules = computed(() => ({
  tags: [
    {
      validator: (value: string[]) =>
        Array.isArray(value) && value.length > 0
          ? true
          : t('至少添加一个标签', 'At least one tag is required')
    }
  ]
}))

const tagRules = computed(() => [
  {
    validator: (value: string[]) =>
      Array.isArray(value) && value.length > 0
        ? true
        : t('至少添加一个标签', 'At least one tag is required')
  }
])

function onSubmit(values: Record<string, any>): void {
  submitted.value = [...((values.tags as string[]) ?? [])]
  errorCount.value = 0
}

function onValidationError(errors: Record<string, string>): void {
  submitted.value = null
  errorCount.value = Object.keys(errors).length
  void validationRef.value?.validate()
}

function addSample(): void {
  if (!form.tags.includes('Vue')) form.tags = [...form.tags, 'Vue']
}

watch(
  () => [...form.tags],
  () => {
    submitted.value = null
    errorCount.value = 0
  }
)
</script>
