<template>
  <div class="flex flex-wrap items-center gap-3">
    <GButton icon="fas fa-plus">{{ t('新建', 'Create') }}</GButton>
    <GButton variant="secondary" icon="fas fa-download">{{ t('导出', 'Export') }}</GButton>
    <GButton variant="danger" icon="fas fa-trash">{{ t('删除', 'Delete') }}</GButton>
    <GButton variant="success" icon="fas fa-check-circle">{{ t('完成', 'Done') }}</GButton>
  </div>
  <div class="mt-4 flex flex-wrap items-center gap-2">
    <GButton variant="secondary" icon="fas fa-edit" icon-only :title="t('编辑', 'Edit')" />
    <GButton variant="secondary" icon="fas fa-copy" icon-only :title="t('复制', 'Copy')" />
    <GButton variant="secondary" icon="fas fa-cog" icon-only :title="t('设置', 'Settings')" />
    <GButton variant="secondary" size="xs" icon="fas fa-eye" icon-only :title="t('查看', 'View')" />
    <GButton variant="secondary" size="sm" icon="fas fa-edit" icon-only :title="t('编辑', 'Edit')" />
    <GButton variant="secondary" size="lg" icon="fas fa-edit" icon-only :title="t('编辑', 'Edit')" />
  </div>
  <div class="mt-4">
    <GButton variant="secondary">
      <template #icon><DdPlus size="16" /></template>
      {{ t('图标插槽优先于 icon 属性', 'Icon slot overrides icon prop') }}
    </GButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DdPlus } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}
</script>
