<template>
  <div class="space-y-4 pb-44">
    <div class="flex flex-wrap items-start gap-8">
      <GDropdown @visible-change="onVisibleChange">
        <template #trigger>
          <button type="button" :class="btnActiveClass">
            {{ t('点击展开', 'Click to open') }}
          </button>
        </template>
        <GDropdownItem icon="fas fa-edit" shortcut="Ctrl+E" @click="log('编辑', 'Edit')">
          {{ t('编辑', 'Edit') }}
        </GDropdownItem>
        <GDropdownItem icon="fas fa-copy" shortcut="Ctrl+C" @click="log('复制', 'Copy')">
          {{ t('复制', 'Copy') }}
        </GDropdownItem>
        <GDropdownItem icon="fas fa-download" disabled @click="log('下载', 'Download')">
          {{ t('下载（禁用）', 'Download (disabled)') }}
        </GDropdownItem>
        <GDropdownItem icon="fas fa-trash" divided danger @click="log('删除', 'Delete')">
          {{ t('删除', 'Delete') }}
        </GDropdownItem>
      </GDropdown>

      <GDropdown trigger="hover" placement="bottom-end">
        <template #trigger>
          <button type="button" :class="btnClass">
            {{ t('悬停展开', 'Hover to open') }}
          </button>
        </template>
        <GDropdownItem icon="fas fa-star" @click="log('收藏', 'Favorite')">
          {{ t('收藏', 'Favorite') }}
        </GDropdownItem>
        <GDropdownItem icon="fas fa-share" @click="log('分享', 'Share')">
          {{ t('分享', 'Share') }}
        </GDropdownItem>
      </GDropdown>
    </div>

    <p class="text-sm text-gray-500">
      {{ t('左侧菜单状态', 'Left menu state') }}：{{ menuVisible ? t('展开', 'open') : t('收起', 'closed') }}
      · {{ t('最近操作', 'Last action') }}：{{ lastAction || '—' }}
    </p>
    <p class="text-sm text-gray-500">
      {{ t('点击菜单项会记录操作，点击空白处收起菜单。', 'Clicking an item logs the action; click elsewhere to close the menu.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GDropdown, GDropdownItem } from '../../../../src/components/ui/feedback/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const menuVisible = ref(false)
const lastAction = ref('')

function onVisibleChange(visible: boolean): void {
  menuVisible.value = visible
}

function log(zh: string, en: string): void {
  lastAction.value = t(zh, en)
}
</script>
