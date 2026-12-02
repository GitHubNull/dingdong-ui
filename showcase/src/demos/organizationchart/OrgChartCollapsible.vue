<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
      <span>{{ t('点击卡片下方的圆形按钮折叠 / 展开该分支。', 'Use the round toggle under a card to collapse or expand its branch.') }}</span>
      <span>{{ t('已折叠', 'Collapsed') }} {{ collapsedCount }} {{ t('个节点', 'nodes') }}</span>
    </div>
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart
        v-model:collapsed-keys="collapsedKeys"
        :value="data"
        collapsible
        :aria-label="t('可折叠组织架构图', 'Collapsible organization chart')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Collapsible：collapsible 为有子节点的卡片渲染折叠按钮，折叠状态经 v-model:collapsed-keys 双向同步。',
          'Official Collapsible: the collapsible prop adds a toggle to nodes with children; the state is synced via v-model:collapsed-keys.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GOrganizationChart } from '../../../../src/components/ui/display/index.ts'
import type { OrganizationChartCollapsedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const data = computed<TreeNode>(() => ({
  key: '0',
  label: t('创始人', 'Founder'),
  children: [
    {
      key: '0-0',
      label: t('产品负责人', 'Product Lead'),
      children: [
        { key: '0-0-0', label: t('UX/UI 设计师', 'UX/UI Designer') },
        { key: '0-0-1', label: t('产品经理', 'Product Manager') }
      ]
    },
    {
      key: '0-1',
      label: t('工程负责人', 'Engineering Lead'),
      children: [
        { key: '0-1-0', label: t('前端工程师', 'Frontend Developer') },
        { key: '0-1-1', label: t('后端工程师', 'Backend Developer') }
      ]
    }
  ]
}))

const collapsedKeys = ref<OrganizationChartCollapsedKeys>({})
const collapsedCount = computed(() => Object.values(collapsedKeys.value ?? {}).filter(Boolean).length)
</script>
