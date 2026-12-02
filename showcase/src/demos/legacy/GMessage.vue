<template>
  <div class="space-y-4">
    <div class="flex flex-wrap gap-3">
      <button type="button" :class="btnActiveClass" @click="push('success')">
        {{ t('成功消息', 'Success') }}
      </button>
      <button type="button" :class="btnClass" @click="push('info')">
        {{ t('普通消息', 'Info') }}
      </button>
      <button type="button" :class="btnClass" @click="push('warning')">
        {{ t('警告消息', 'Warning') }}
      </button>
      <button type="button" :class="btnClass" @click="push('error')">
        {{ t('错误消息', 'Error') }}
      </button>
      <button type="button" :class="btnClass" @click="pushPersistent">
        {{ t('不自动关闭', 'Persistent') }}
      </button>
      <button type="button" :class="btnClass" @click="clearAll">
        {{ t('清空全部', 'Clear all') }}
      </button>
    </div>

    <p class="text-sm text-gray-500">
      {{ t('消息固定在页面顶部居中，默认 3 秒后自动关闭；通过组件 ref 调用命令式方法。', 'Messages are fixed top-center and auto-dismiss after 3 seconds; they are triggered imperatively through the component ref.') }}
    </p>
    <p class="text-sm text-gray-500">
      {{ t('最近触发', 'Last trigger') }}：{{ lastTrigger || '—' }}
    </p>

    <GMessage ref="messageRef" :max-count="4" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GMessage } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type MessageType = 'success' | 'info' | 'warning' | 'error'

const messageRef = ref<InstanceType<typeof GMessage> | null>(null)
const lastTrigger = ref('')

const labels: Record<MessageType, [string, string]> = {
  success: ['保存成功', 'Saved successfully'],
  info: ['这是一条提示消息', 'This is an informational message'],
  warning: ['磁盘空间不足', 'Low disk space'],
  error: ['操作失败，请重试', 'Operation failed, please retry']
}

function push(type: MessageType): void {
  const [zh, en] = labels[type]
  const content = t(zh, en)
  lastTrigger.value = content
  if (!messageRef.value) return
  switch (type) {
    case 'success':
      messageRef.value.success(content)
      break
    case 'info':
      messageRef.value.info(content)
      break
    case 'warning':
      messageRef.value.warning(content)
      break
    case 'error':
      messageRef.value.error(content)
      break
  }
}

function pushPersistent(): void {
  const content = t('这条消息不会自动关闭，可手动点 × 关闭', 'This message does not auto-dismiss; close it with ×')
  lastTrigger.value = content
  messageRef.value?.info(content, { duration: 0 })
}

function clearAll(): void {
  messageRef.value?.clear()
  lastTrigger.value = t('已清空全部消息', 'All messages cleared')
}
</script>
