<template>
  <div class="space-y-2">
    <p class="text-sm text-slate-600">
      {{ t('已选：', 'Selected: ') }}{{ selectedText }}
    </p>
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart
        v-model:selection-keys="selectionKeys"
        :value="data"
        selection-mode="multiple"
        :aria-label="t('多选组织架构图', 'Multiple selection organization chart')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Multiple：selectionMode="multiple" 下每个节点独立切换，可同时选中多个节点，选中键集合经 selectionKeys 返回。',
          'Official Multiple: with selectionMode="multiple" each node toggles independently, several nodes can be selected and the key set is reported via selectionKeys.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GOrganizationChart } from '../../../../src/components/ui/display/index.ts'
import type { OrganizationChartSelectionKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'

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

const selectionKeys = ref<OrganizationChartSelectionKeys>({})

const selectedLabels = computed(() => {
  const keys = Object.keys(selectionKeys.value ?? {}).filter(key => selectionKeys.value[key]?.checked)
  return keys.map(key => findLabel(data.value, key)).filter(Boolean)
})

const selectedText = computed(() => selectedLabels.value.join(t('、', ', ')) || t('无', '—'))

function findLabel(node: TreeNode, key: string): string {
  if (node.key === key) return String(node.label ?? key)
  for (const child of node.children ?? []) {
    const hit = findLabel(child, key)
    if (hit) return hit
  }
  return ''
}
</script>
