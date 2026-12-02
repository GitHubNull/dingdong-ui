<template>
  <div class="grid max-w-xl gap-8">
    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('自动校验（change 触发）', 'Auto validation (change trigger)') }}
      </h3>
      <p class="mb-3 text-xs text-gray-500">
        {{ t('输入后自动校验，通过后显示成功提示。', 'Validates as you type; shows success when valid.') }}
      </p>
      <GValidation
        :model-value="email"
        :label="t('邮箱', 'Email')"
        :rules="emailRules"
        required
        :help="t('例如 name@example.com。', 'For example name@example.com.')"
        show-success
        :success-message="t('邮箱格式正确', 'Email looks good')"
        validate-trigger="change"
        @validation-change="handleEmailChange"
      >
        <template #default="{ error }">
          <GInput v-model="email" :class="error ? 'rounded-lg ring-1 ring-red-200' : ''" placeholder="name@example.com" />
        </template>
      </GValidation>
    </section>

    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('规则组合：必填 + 长度 + 数字', 'Combined rules: required + length + digit') }}
      </h3>
      <p class="mb-3 text-xs text-gray-500">
        {{ t('规则按顺序执行，失败即停止并给出对应提示。', 'Rules run in order and stop at the first failure.') }}
      </p>
      <GValidation
        :model-value="password"
        :label="t('密码', 'Password')"
        :rules="passwordRules"
        required
        show-success
        validate-trigger="change"
      >
        <GInput
          v-model="password"
          type="password"
          :placeholder="t('至少 8 位并包含数字', 'At least 8 characters with a digit')"
        />
      </GValidation>
    </section>

    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('手动校验（manual）', 'Manual validation (manual)') }}
      </h3>
      <p class="mb-3 text-xs text-gray-500">
        {{ t('点击按钮才执行校验。', 'Validation only runs when the button is clicked.') }}
      </p>
      <GValidation
        :model-value="nickname"
        :label="t('昵称', 'Nickname')"
        :rules="nicknameRules"
        validate-trigger="manual"
        show-success
        @validation-change="handleNicknameChange"
      >
        <template #default="{ validate }">
          <div class="flex items-center gap-2">
            <GInput v-model="nickname" class="flex-1" :placeholder="t('至少 3 个字符', 'At least 3 characters')" />
            <button
              type="button"
              class="shrink-0 rounded-lg bg-primary-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-700"
              @click="validate"
            >
              {{ t('校验', 'Validate') }}
            </button>
          </div>
        </template>
      </GValidation>
    </section>

    <section>
      <h3 class="mb-1 text-sm font-semibold text-gray-900">
        {{ t('水平布局（layout="horizontal"）', 'Horizontal layout (layout="horizontal")') }}
      </h3>
      <p class="mb-3 text-xs text-gray-500">
        {{ t('标签右对齐、宽度由 label-width 控制，适合紧凑表单。', 'The label sits on the left with a fixed label-width, for compact forms.') }}
      </p>
      <GValidation
        :model-value="token"
        :label="t('会话令牌', 'Session token')"
        :rules="tokenRules"
        layout="horizontal"
        label-width="88px"
        required
        :help="t('至少 6 个字符。', 'At least 6 characters.')"
        validate-trigger="change"
      >
        <GInput v-model="token" :placeholder="t('至少 6 个字符', 'At least 6 characters')" />
      </GValidation>
    </section>

    <div class="flex flex-wrap items-center gap-4 rounded-lg bg-gray-50 px-4 py-3 text-sm">
      <span class="text-gray-500">{{ t('最近结果', 'Latest result') }}</span>
      <span :class="emailStatus.cls">{{ t('邮箱', 'Email') }}：{{ emailStatus.text }}</span>
      <span :class="nicknameStatus.cls">{{ t('昵称', 'Nickname') }}：{{ nicknameStatus.text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GValidation } from '../../../../src/components/ui/form/index.ts'
import { GInput } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const email = ref('')
const password = ref('')
const nickname = ref('')
const token = ref('')

const emailValid = ref<boolean | null>(null)
const nicknameValid = ref<boolean | null>(null)

const emailRules = computed(() => [
  { required: true, message: t('请输入邮箱地址', 'Email is required') },
  { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('邮箱格式不正确', 'Invalid email format') }
])

const passwordRules = computed(() => [
  { required: true, message: t('请输入密码', 'Password is required') },
  { minLength: 8, message: t('密码至少 8 个字符', 'Password must be at least 8 characters') },
  { validator: (value: string) => /\d/.test(value) || t('密码需包含数字', 'Password must include a digit') }
])

const nicknameRules = computed(() => [
  { required: true, message: t('请输入昵称', 'Nickname is required') },
  { minLength: 3, message: t('昵称至少 3 个字符', 'Nickname must be at least 3 characters') }
])

const tokenRules = computed(() => [
  { required: true, message: t('请输入会话令牌', 'Session token is required') },
  { minLength: 6, message: t('会话令牌至少 6 个字符', 'Session token must be at least 6 characters') }
])

function statusOf(state: boolean | null): { text: string; cls: string } {
  if (state === null) return { text: t('待校验', 'pending'), cls: 'text-gray-400' }
  if (state) return { text: t('通过', 'passed'), cls: 'text-green-600' }
  return { text: t('待修正', 'needs fix'), cls: 'text-red-600' }
}

const emailStatus = computed(() => statusOf(emailValid.value))
const nicknameStatus = computed(() => statusOf(nicknameValid.value))

function handleEmailChange(valid: boolean): void {
  emailValid.value = valid
}

function handleNicknameChange(valid: boolean): void {
  nicknameValid.value = valid
}
</script>
