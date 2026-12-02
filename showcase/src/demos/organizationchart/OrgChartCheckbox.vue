<template>
  <div class="space-y-2">
    <p class="text-sm text-slate-600">{{ summary }}</p>
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart
        v-model:selection-keys="selectionKeys"
        :value="data"
        selection-mode="checkbox"
        :aria-label="t('复选组织架构图', 'Checkbox selection organization chart')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Checkbox：勾选级联全部后代，祖先节点以半选态（indeterminate）标记；也可直接点击节点卡片切换勾选。',
          'Official Checkbox: checking cascades to all descendants and ancestors show the indeterminate state; clicking a node card also toggles its check.'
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

const checkedKeys = computed(() =>
  Object.keys(selectionKeys.value ?? {}).filter(key => selectionKeys.value[key]?.checked)
)
const partialKeys = computed(() =>
  Object.keys(selectionKeys.value ?? {}).filter(key => selectionKeys.value[key]?.partialChecked)
)

const summary = computed(() =>
  t(
    `已选 ${checkedKeys.value.length} 个节点，${partialKeys.value.length} 个祖先半选`,
    `${checkedKeys.value.length} node(s) selected, ${partialKeys.value.length} partially selected ancestor(s)`
  )
)
</script>
