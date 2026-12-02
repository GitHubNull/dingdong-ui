<template>
  <div class="space-y-4">
    <div class="flex flex-wrap gap-3">
      <button type="button" :class="btnActiveClass" @click="basicOpen = true">
        {{ t('打开基础确认框', 'Open basic confirm') }}
      </button>
      <button
        type="button"
        class="rounded border border-red-600 bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
        @click="dangerOpen = true"
      >
        {{ t('打开删除确认框', 'Open delete confirm') }}
      </button>
    </div>

    <p class="text-sm text-gray-500">
      {{ t('确认结果', 'Result') }}：{{ lastAction || '—' }}
    </p>

    <GConfirm
      v-model="basicOpen"
      type="info"
      :title="t('确认提交表单？', 'Submit the form?')"
      :content="t('提交后仍可再次编辑，但会生成一条新记录。', 'You can still edit after submitting, but a new record will be created.')"
      :confirm-text="t('提交', 'Submit')"
      :cancel-text="t('取消', 'Cancel')"
      @confirm="lastAction = t('已确认提交', 'Submission confirmed')"
      @cancel="lastAction = t('已取消提交', 'Submission cancelled')"
    />

    <GConfirm
      v-model="dangerOpen"
      type="warning"
      confirm-button-type="danger"
      :title="t('删除这条记录？', 'Delete this record?')"
      :content="t('删除后不可恢复。确认按钮在 beforeConfirm 完成前显示加载状态。', 'Deletion cannot be undone. The confirm button shows a loading state until beforeConfirm resolves.')"
      :confirm-text="t('删除', 'Delete')"
      :before-confirm="delayConfirm"
      @confirm="lastAction = t('记录已删除', 'Record deleted')"
      @cancel="lastAction = t('已取消删除', 'Deletion cancelled')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GConfirm } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const basicOpen = ref(false)
const dangerOpen = ref(false)
const lastAction = ref('')

async function delayConfirm(): Promise<boolean> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, 800))
  return true
}
</script>
