<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :class="btnActiveClass" @click="restoreAll">
        {{ t('重新显示已关闭的提醒', 'Restore dismissed alerts') }}
      </button>
      <span class="text-sm text-gray-500">
        {{ t('点击提醒右侧的关闭按钮可关闭。', 'Use the close button on the right to dismiss an alert.') }}
      </span>
    </div>

    <GAlert
      v-model="infoVisible"
      type="info"
      :title="t('提示', 'Notice')"
      :description="t('info 类型用于一般说明，title 与 description 也可改用默认插槽。', 'The info type is for general notices; title and description can also be replaced by the default slot.')"
      closable
      @close="lastAction = t('提示提醒已关闭', 'Notice dismissed')"
    />
    <GAlert v-model="successVisible" type="success" :title="t('保存成功', 'Saved successfully')" closable>
      {{ t('操作已完成，数据已写入本地。默认插槽适合放置较丰富的内容。', 'The operation finished and data was stored locally. The default slot fits richer content.') }}
    </GAlert>
    <GAlert
      v-model="warningVisible"
      type="warning"
      :title="t('注意', 'Heads up')"
      :description="t('此操作会覆盖同名文件。', 'This will overwrite files with the same name.')"
      closable
      show-icon
    />
    <GAlert
      v-model="errorVisible"
      type="error"
      :title="t('同步失败', 'Sync failed')"
      :description="t('网络连接中断，请检查网络后重试。', 'The connection dropped. Check your network and retry.')"
      closable
    >
      <template #action>
        <button type="button" :class="btnClass" @click="retry">
          {{ t('重试', 'Retry') }}
        </button>
      </template>
    </GAlert>
    <GAlert
      type="info"
      :title="t('横幅提醒', 'Banner alert')"
      :description="t('banner 去掉了左右边框与圆角，适合放在页面顶部。', 'banner removes side borders and radius, fitting page tops.')"
      banner
      center
      :show-icon="false"
    />

    <p class="text-sm text-gray-500">
      {{ t('最近操作', 'Last action') }}：{{ lastAction || '—' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GAlert } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const infoVisible = ref(true)
const successVisible = ref(true)
const warningVisible = ref(true)
const errorVisible = ref(true)
const lastAction = ref('')

function restoreAll(): void {
  infoVisible.value = true
  successVisible.value = true
  warningVisible.value = true
  errorVisible.value = true
  lastAction.value = t('已恢复全部提醒', 'All alerts restored')
}

function retry(): void {
  errorVisible.value = false
  lastAction.value = t('已点击重试，错误提醒关闭', 'Retry clicked; the error alert was dismissed')
}
</script>
