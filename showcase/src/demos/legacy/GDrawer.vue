<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="option in placements"
        :key="option.value"
        type="button"
        :class="btnClass"
        @click="openDrawer(option.value)"
      >
        {{ t(option.zh, option.en) }}
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
      <label class="flex items-center gap-2">
        <input v-model="mask" type="checkbox" class="h-4 w-4" />
        {{ t('遮罩', 'Mask') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="maskClosable" type="checkbox" class="h-4 w-4" />
        {{ t('点击遮罩关闭', 'Mask closable') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="keyboard" type="checkbox" class="h-4 w-4" />
        {{ t('ESC 关闭', 'ESC to close') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="closable" type="checkbox" class="h-4 w-4" />
        {{ t('关闭按钮', 'Closable') }}
      </label>
    </div>

    <GDrawer
      v-model="open"
      :title="drawerTitle"
      :placement="placement"
      :width="360"
      :height="280"
      :mask="mask"
      :mask-closable="maskClosable"
      :keyboard="keyboard"
      :closable="closable"
      @open="log('open')"
      @close="log('close')"
      @after-open="log('afterOpen')"
      @after-close="log('afterClose')"
    >
      <div class="space-y-3 text-sm leading-6 text-gray-600">
        <p>
          {{
            t(
              '抽屉通过 Teleport 渲染到 body，可从四个方向滑出；可点击遮罩、按 ESC 或使用关闭按钮收起，底部操作由 footer 插槽提供。',
              'The drawer teleports to body and slides in from four edges; close it via the mask, ESC, or the close button. The footer slot holds the actions.'
            )
          }}
        </p>
        <ul class="list-inside list-disc space-y-1">
          <li>{{ t('当前方向', 'Placement') }}：{{ placement }}</li>
          <li>
            {{ t('遮罩', 'Mask') }}：{{ mask ? t('开', 'on') : t('关', 'off') }} ·
            {{ t('点击遮罩关闭', 'Mask closable') }}：{{ maskClosable ? t('是', 'yes') : t('否', 'no') }}
          </li>
          <li>{{ t('键盘 ESC', 'Keyboard ESC') }}：{{ keyboard ? t('启用', 'enabled') : t('禁用', 'disabled') }}</li>
        </ul>
      </div>
      <template #footer>
        <button type="button" :class="btnClass" @click="open = false">{{ t('取消', 'Cancel') }}</button>
        <button type="button" :class="btnActiveClass" @click="open = false">{{ t('确定', 'OK') }}</button>
      </template>
    </GDrawer>

    <div class="rounded-lg border border-gray-200 bg-white p-3">
      <p class="text-sm font-medium text-gray-700">{{ t('生命周期事件', 'Lifecycle events') }}</p>
      <ul class="mt-1 space-y-1 text-xs text-gray-500">
        <li v-for="(event, index) in logs" :key="index">{{ eventLabel(event) }}</li>
        <li v-if="logs.length === 0">{{ t('暂无事件，打开抽屉试试', 'No events yet — open the drawer') }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GDrawer } from '../../../../src/components/ui/navigation/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type DrawerEvent = 'open' | 'close' | 'afterOpen' | 'afterClose'
type Placement = 'left' | 'right' | 'top' | 'bottom'

const open = ref(false)
const placement = ref<Placement>('right')
const mask = ref(true)
const maskClosable = ref(true)
const keyboard = ref(true)
const closable = ref(true)
const logs = ref<DrawerEvent[]>([])

const placements = [
  { value: 'right', zh: '从右侧滑出', en: 'From right' },
  { value: 'left', zh: '从左侧滑出', en: 'From left' },
  { value: 'top', zh: '从顶部滑出', en: 'From top' },
  { value: 'bottom', zh: '从底部滑出', en: 'From bottom' }
] as const

const drawerTitle = computed(() => t('抽屉面板', 'Drawer panel'))

function openDrawer(value: Placement): void {
  placement.value = value
  open.value = true
}

function log(event: DrawerEvent): void {
  logs.value = [event, ...logs.value].slice(0, 6)
}

function eventLabel(event: DrawerEvent): string {
  const labels: Record<DrawerEvent, string> = {
    open: t('打开', 'open'),
    close: t('关闭', 'close'),
    afterOpen: t('打开完成', 'afterOpen'),
    afterClose: t('关闭完成', 'afterClose')
  }
  return labels[event]
}
</script>
