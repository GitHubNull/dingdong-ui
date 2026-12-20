<template>
  <div class="space-y-2">
    <div class="relative flex h-[420px] justify-center rounded-lg border border-gray-200 bg-gray-50 p-4">
      <span class="absolute left-3 top-2 text-xs text-gray-500">
        {{ t('#button + #item 插槽', '#button + #item slots') }}
      </span>
      <GSpeedDial
        :model="items"
        direction="down"
        :transition-delay="50"
        :style="{ position: 'absolute', top: '1.5rem' }"
        button-class="!bg-amber-500 hover:!bg-amber-600 focus:!ring-amber-400"
        :button-props="{ 'aria-label': t('自定义菜单', 'Custom menu') }"
        :action-button-props="{
          class: '!h-auto !w-auto !rounded-none !border-0 !bg-transparent !p-0 !shadow-none hover:!bg-transparent'
        }"
      >
        <template #button="{ visible }">
          <component :is="visible ? DdClose : RiMenuLine" size="20" />
        </template>
        <template #item="{ item }">
          <span class="flex items-center gap-3">
            <span class="flex w-28 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600">
              {{ item.label }}
            </span>
            <span class="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600">
              <component :is="item.iconComponent" size="20" />
            </span>
          </span>
        </template>
      </GSpeedDial>
    </div>
    <div v-if="logs.length" class="rounded border border-gray-200 bg-white p-3">
      <p class="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
        <DdHistory size="14" />
        {{ t('动作日志', 'Action log') }}
      </p>
      <p v-for="(entry, index) in logs" :key="`${entry}-${index}`" class="text-xs text-gray-600">{{ entry }}</p>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('button 插槽替换主按钮内容（菜单/关闭图标），item 插槽用「文字胶囊 + 圆形图标」接管动作项；点击动作执行命令并收起。', 'The button slot replaces the trigger content (menu/close icon) and the item slot renders each action as a label pill plus icon circle; choosing one runs its command and closes the menu.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Template 节：button / item 插槽完全接管渲染，官方 toggleCallback 在本库由动作按钮统一处理，无需手动调用。', 'Official Template: the button / item slots take over rendering; the official toggleCallback is handled by the built-in action button here, so no manual call is needed.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdClose, DdCopy, DdHistory, DdSave, DdShare } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiHeartLine, RiMenuLine, RiPrinterLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GSpeedDial } from '../../../../src/components/ui/feedback/index.ts'
import type { SpeedDialItem } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const logs = ref<string[]>([])

function pushLog(text: string): void {
  logs.value = [text, ...logs.value].slice(0, 5)
}

const actions = [
  { zh: '喜欢', en: 'Like', iconComponent: RiHeartLine },
  { zh: '分享', en: 'Share', iconComponent: DdShare },
  { zh: '打印', en: 'Print', iconComponent: RiPrinterLine },
  { zh: '保存', en: 'Save', iconComponent: DdSave },
  { zh: '复制', en: 'Copy', iconComponent: DdCopy }
]

const items = computed<SpeedDialItem[]>(() =>
  actions.map(action => ({
    label: t(action.zh, action.en),
    iconComponent: action.iconComponent,
    command: () => pushLog(`${t('执行：', 'Ran: ')}${t(action.zh, action.en)}`)
  }))
)
</script>
