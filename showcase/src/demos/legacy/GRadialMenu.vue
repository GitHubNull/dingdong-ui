<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :class="btnActiveClass" @click="openMenu">
        {{ t('以内容区为中心打开', 'Open at the content center') }}
      </button>
      <span class="text-sm text-gray-500">
        {{ t('也可以在下方区域直接右键打开', 'You can also right-click inside the area below') }}
      </span>
    </div>

    <GRadialMenu ref="menuRef" :items="items" @select="onSelect" @ring-change="onRingChange">
      <div
        class="flex h-48 select-none items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 text-center text-sm text-gray-500"
      >
        {{ t('在此区域右键打开环形菜单；展开「文件」或「编辑」可进入第二环', 'Right-click here to open the radial menu; expand File or Edit to reach the second ring') }}
      </div>
    </GRadialMenu>

    <p class="text-sm text-gray-500">
      {{ t('可见环数', 'Visible rings') }}：{{ ringCount }}
      · {{ t('最近选择', 'Last selection') }}：{{ lastSelection || '—' }}
    </p>
    <p class="text-sm text-gray-500">
      {{ t('选择叶子扇区或按 Esc 关闭；再次点击按钮可重新打开。', 'Select a leaf sector or press Esc to close; click the button again to reopen.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GRadialMenu } from '../../../../src/components/ui/feedback/index.ts'
import type { RadialMenuItem } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const menuRef = ref<InstanceType<typeof GRadialMenu> | null>(null)
const ringCount = ref(0)
const lastSelection = ref('')

const items = computed<RadialMenuItem[]>(() => [
  {
    id: 'file',
    label: t('文件', 'File'),
    icon: 'fas fa-file',
    children: [
      { id: 'new', label: t('新建', 'New'), icon: 'fas fa-plus' },
      { id: 'open', label: t('打开', 'Open'), icon: 'fas fa-folder-open' }
    ]
  },
  {
    id: 'edit',
    label: t('编辑', 'Edit'),
    icon: 'fas fa-pen',
    children: [
      { id: 'copy', label: t('复制', 'Copy'), icon: 'fas fa-copy' },
      { id: 'paste', label: t('粘贴', 'Paste'), icon: 'fas fa-paste' }
    ]
  },
  { id: 'share', label: t('分享', 'Share'), icon: 'fas fa-share' },
  { id: 'delete', label: t('删除', 'Delete'), icon: 'fas fa-trash' }
])

function openMenu(): void {
  menuRef.value?.open()
}

function onSelect(_item: RadialMenuItem, path: RadialMenuItem[]): void {
  lastSelection.value = path.map((step) => step.label).join(' / ')
}

function onRingChange(count: number): void {
  ringCount.value = count
}
</script>
