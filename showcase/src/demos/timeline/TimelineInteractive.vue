<template>
  <div class="space-y-2">
    <div class="mx-auto max-w-xl">
      <div class="mb-4 flex items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-gray-900">{{ t('新手引导', 'Onboarding Progress') }}</p>
          <p class="text-xs text-gray-500">
            {{ completed.length }} / {{ steps.length }} {{ t('步已完成', 'steps completed') }}
          </p>
        </div>
        <GButton variant="secondary" size="sm" @click="reset">
          <template #icon>
            <DdRefresh size="14" />
          </template>
          {{ t('重置', 'Reset') }}
        </GButton>
      </div>
      <div class="mb-5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          class="h-full rounded-full bg-blue-600 transition-all duration-500"
          :style="{ width: `${(completed.length / steps.length) * 100}%` }"
        ></div>
      </div>
      <GTimeline :value="steps" data-key="id">
        <template #marker="{ item }">
          <button
            type="button"
            :class="markerClass(item.id)"
            :disabled="statusOf(item.id) !== 'current'"
            :aria-label="`${t('完成步骤', 'Complete step')}: ${item.label}`"
            @click="complete(item.id)"
          >
            <DdCheck v-if="statusOf(item.id) === 'completed'" size="16" />
            <component :is="item.icon" v-else size="16" />
          </button>
        </template>
        <template #content="{ item }">
          <div class="py-1">
            <p
              class="text-sm font-medium"
              :class="statusOf(item.id) === 'pending' ? 'text-gray-400' : 'text-gray-900'"
            >
              {{ item.label }}
            </p>
            <p v-if="statusOf(item.id) === 'current'" class="mt-1 text-xs text-blue-600">
              {{ t('点击标记完成该步骤', 'Click the marker to complete this step') }}
            </p>
          </div>
        </template>
      </GTimeline>
      <div
        v-if="completed.length === steps.length"
        class="mt-4 flex flex-col items-center gap-1 rounded-lg border border-green-200 bg-green-50 p-4"
      >
        <DdCheckCircle size="24" class="text-green-500" />
        <p class="text-sm font-semibold text-green-700">{{ t('引导已完成！', 'Onboarding Complete!') }}</p>
        <p class="text-xs text-green-600">{{ t('你已完成全部步骤。', "You've completed all the steps.") }}</p>
      </div>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Interactive：点击当前步骤的 marker 按钮推进进度，进度条与完成态联动，全部完成后出现完成提示，可随时重置。', 'Official Interactive: click the marker button of the current step to advance, the progress bar and completed states update live, a completion banner appears at the end, and Reset starts over.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdCheck, DdCheckCircle, DdRefresh } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiIdCardLine, RiMailLine, RiShoppingBagLine, RiStarLine, RiUserAddLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'
import { GTimeline } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const steps = computed(() => [
  { id: 1, label: t('账号已创建', 'Account Created'), icon: RiUserAddLine },
  { id: 2, label: t('邮箱已验证', 'Email Verified'), icon: RiMailLine },
  { id: 3, label: t('资料已完善', 'Profile Completed'), icon: RiIdCardLine },
  { id: 4, label: t('完成首笔购买', 'First Purchase'), icon: RiShoppingBagLine },
  { id: 5, label: t('发表评价', 'Review Posted'), icon: RiStarLine }
])

const completed = ref<number[]>([1])

function nextStepId(): number | null {
  const done = new Set(completed.value)
  const next = steps.value.find(step => !done.has(step.id))
  return next ? next.id : null
}

function statusOf(id: number): 'completed' | 'current' | 'pending' {
  if (completed.value.includes(id)) return 'completed'
  return id === nextStepId() ? 'current' : 'pending'
}

const markerBaseClass =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors'

function markerClass(id: number): string[] {
  const status = statusOf(id)
  if (status === 'completed') {
    return [markerBaseClass, 'cursor-default border-green-500 bg-green-500 text-white']
  }
  if (status === 'current') {
    return [markerBaseClass, 'cursor-pointer border-blue-600 bg-blue-600 text-white hover:bg-blue-700']
  }
  return [markerBaseClass, 'cursor-not-allowed border-gray-300 bg-white text-gray-400']
}

function complete(id: number): void {
  if (statusOf(id) !== 'current') return
  completed.value = [...completed.value, id]
}

function reset(): void {
  completed.value = [1]
}
</script>
