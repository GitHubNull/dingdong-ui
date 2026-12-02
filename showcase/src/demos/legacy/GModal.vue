<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :class="btnActiveClass" @click="open = true">
        {{ t('打开模态框', 'Open modal') }}
      </button>
      <label class="flex items-center gap-2 text-sm text-gray-700">
        <input v-model="maskClosable" type="checkbox" class="h-4 w-4" />
        {{ t('允许点击遮罩关闭', 'Allow closing by clicking overlay') }}
      </label>
    </div>

    <p class="text-sm text-gray-500">
      {{ t('最近操作', 'Last action') }}：{{ lastAction || '—' }}
    </p>

    <GModal
      v-model="open"
      :title="t('编辑资料', 'Edit profile')"
      :mask-closable="maskClosable"
      size="medium"
      @close="lastAction = t('通过关闭按钮、遮罩或 Esc 关闭', 'Closed via button, overlay or Esc')"
    >
      <p class="text-sm leading-6 text-gray-600">
        {{ t('正文放入默认插槽；标题来自 title 属性，右上角关闭按钮由 closable 控制（默认显示）。', 'Body content goes into the default slot. The title comes from the title prop and the close button is controlled by closable (shown by default).') }}
      </p>
      <div class="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
        {{ t('页脚通过 footer 插槽放置取消与保存按钮；遮罩关闭、Esc 关闭同样受控于组件属性。', 'The footer slot holds cancel and save buttons; overlay and Esc closing are controlled by component props as well.') }}
      </div>
      <template #footer>
        <button type="button" :class="btnClass" @click="open = false">
          {{ t('取消', 'Cancel') }}
        </button>
        <button type="button" :class="btnActiveClass" @click="save">
          {{ t('保存', 'Save') }}
        </button>
      </template>
    </GModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GModal } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const open = ref(false)
const maskClosable = ref(true)
const lastAction = ref('')

function save(): void {
  lastAction.value = t('已保存并关闭', 'Saved and closed')
  open.value = false
}
</script>
