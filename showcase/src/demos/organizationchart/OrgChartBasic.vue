<template>
  <div class="space-y-2">
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart :value="data" :aria-label="t('组织架构图', 'Organization chart')" />
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Basic：value 传入单根组织树，默认节点卡片按层级连线渲染，无选择与折叠。',
          'Official Basic: value holds a single root node; default cards are rendered with connector lines, without selection or collapse.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GOrganizationChart } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'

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
</script>
