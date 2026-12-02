<template>
  <div class="grid max-w-2xl gap-10">
    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('顶部标签（默认纵向布局）', 'Top labels (vertical layout)') }}
      </h3>
      <p class="mb-4 text-xs text-gray-500">
        {{ t('label-position="top" 时标签位于控件上方，多种字段共用同一对齐线。', 'With label-position="top" every label sits above its control on the same alignment line.') }}
      </p>
      <GForm :model="profile" :rules="rules" label-position="top">
        <GFormItem
          :label="t('用户名', 'Username')"
          name="username"
          required
          :help="t('3-16 个字母或数字，点击按钮触发校验。', '3-16 letters or digits; click the button to validate.')"
        >
          <template #default="{ validate }">
            <div class="flex items-center gap-2">
              <GInput
                v-model="profile.username"
                class="flex-1"
                :placeholder="t('输入用户名', 'Enter a username')"
              />
              <button
                type="button"
                class="shrink-0 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                @click="validate"
              >
                {{ t('立即校验', 'Validate') }}
              </button>
            </div>
          </template>
        </GFormItem>

        <GFormItem
          :label="t('昵称', 'Nickname')"
          name="nickname"
          :help="t('可选字段，留空不影响提交。', 'Optional field; can be left empty.')"
        >
          <GInput v-model="profile.nickname" :placeholder="t('可选', 'Optional')" />
        </GFormItem>
      </GForm>
    </section>

    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('右侧标签（label-position="right"）', 'Right labels (label-position="right")') }}
      </h3>
      <p class="mb-4 text-xs text-gray-500">
        {{ t('标签右对齐，宽度由 label-width 控制，多条字段对齐同一列。', 'Right-aligned labels share the width from label-width, so fields line up in one column.') }}
      </p>
      <div>
        <GFormItem
          :label="t('邮箱', 'Email')"
          label-position="right"
          label-width="88px"
          :help="t('用于接收告警通知。', 'Used for alert notifications.')"
        >
          <GInput placeholder="name@example.com" />
        </GFormItem>
        <GFormItem :label="t('角色', 'Role')" label-position="right" label-width="88px">
          <GInput :placeholder="t('管理员', 'Administrator')" />
        </GFormItem>
      </div>
    </section>

    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('独立使用：error 受控反馈', 'Standalone: controlled error feedback') }}
      </h3>
      <p class="mb-4 text-xs text-gray-500">
        {{ t('不放在 GForm 里也可单独使用，error 会替换 help 显示。', 'Works outside GForm; the error prop replaces help when set.') }}
      </p>
      <GFormItem
        :label="t('API 地址', 'API endpoint')"
        label-position="top"
        required
        :error="endpointError"
        :help="t('需以 https:// 开头。', 'Must start with https://.')"
      >
        <GInput v-model="endpoint" placeholder="https://api.example.com" />
      </GFormItem>
      <p class="mt-2 text-xs text-gray-400">
        {{ t('输入不以 https:// 开头时，error 会替换 help 显示。', 'Typing a value without https:// replaces help with error.') }}
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GForm, GFormItem } from '../../../../src/components/ui/form/index.ts'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const profile = reactive({ username: '', nickname: '' })
const endpoint = ref('')

const rules = computed(() => ({
  username: [
    { required: true, message: t('请输入用户名', 'Username is required') },
    { min: 3, max: 16, message: t('用户名需为 3-16 个字符', 'Username must be 3-16 characters') },
    { pattern: /^[a-zA-Z0-9]+$/, message: t('只能包含字母与数字', 'Only letters and digits are allowed') }
  ]
}))

const endpointError = computed(() => {
  if (!endpoint.value || endpoint.value.startsWith('https://')) return ''
  return t('地址需以 https:// 开头', 'The endpoint must start with https://')
})
</script>
