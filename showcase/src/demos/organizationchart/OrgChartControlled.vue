<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" :class="btnClass" @click="expandAll">{{ t('全部展开', 'Expand all') }}</button>
      <button type="button" :class="btnClass" @click="collapseAll">{{ t('全部收起', 'Collapse all') }}</button>
      <span class="text-xs text-slate-500">
        {{ t('collapsedKeys：', 'collapsedKeys: ') }}{{ collapsedKeysText }}
      </span>
    </div>
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart
        v-model:collapsed-keys="collapsedKeys"
        :value="data"
        collapsible
        :aria-label="t('受控折叠组织架构图', 'Controlled organization chart')"
      >
        <template #toggleicon="{ collapsed }">
          <DdChevronRight v-if="collapsed" size="16" />
          <DdChevronDown v-else size="16" />
        </template>
      </GOrganizationChart>
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Controlled：collapsedKeys 受控折叠，“全部收起”仅折叠根节点即隐藏整棵子树；toggleicon 插槽按 collapsed 切换箭头图标。',
          'Official Controlled: collapsedKeys drives the collapsed state; Collapse all collapses the root and hides the whole subtree; the toggleicon slot swaps the chevron by collapsed.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdChevronDown, DdChevronRight } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GOrganizationChart } from '../../../../src/components/ui/display/index.ts'
import type { OrganizationChartCollapsedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass } from '../shared/data'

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

const collapsedKeysText = computed(() => {
  const keys = Object.keys(collapsedKeys.value ?? {}).filter(key => collapsedKeys.value[key])
  return keys.length > 0 ? keys.join(', ') : t('{}（全部展开）', '{} (all expanded)')
})

function expandAll(): void {
  collapsedKeys.value = {}
}

function collapseAll(): void {
  collapsedKeys.value = { '0': true }
}
</script>
