<template>
  <div class="space-y-2">
    <div class="overflow-x-auto rounded-md border border-slate-200 bg-white p-4">
      <GOrganizationChart
        v-model:collapsed-keys="collapsedKeys"
        :value="data"
        collapsible
        :aria-label="t('自定义节点组织架构图', 'Organization chart with custom node content')"
      >
        <template #default="{ node }">
          <span class="flex items-center gap-2 text-left">
            <GAvatar :text="node.initials" :size="34" :background-color="node.color" color="#ffffff" />
            <span class="flex min-w-0 flex-col items-start gap-0.5">
              <span class="flex flex-wrap items-center gap-1.5">
                <span class="whitespace-nowrap text-sm font-semibold leading-5 text-slate-800">
                  {{ node.personName }}
                </span>
                <span
                  class="whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                  :class="deptBadgeClass[node.dept]"
                >
                  {{ deptLabel(node.dept) }}
                </span>
              </span>
              <span class="whitespace-nowrap text-xs leading-4 text-slate-500">{{ node.role }}</span>
            </span>
          </span>
        </template>
      </GOrganizationChart>
    </div>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Content：默认插槽自定义节点卡片（头像、职位、部门徽标），组织图仍保留连线与内置折叠按钮。',
          'Official Content: the default slot customizes node cards (avatar, role, department badge) while connectors and the built-in collapse toggle remain.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GAvatar, GOrganizationChart } from '../../../../src/components/ui/display/index.ts'
import type { OrganizationChartCollapsedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const collapsedKeys = ref<OrganizationChartCollapsedKeys>({})

const deptLabels: Record<string, [string, string]> = {
  exec: ['管理层', 'Executive'],
  rd: ['研发', 'Engineering'],
  market: ['市场', 'Marketing']
}

const deptBadgeClass: Record<string, string> = {
  exec: 'bg-slate-200 text-slate-700',
  rd: 'bg-sky-100 text-sky-700',
  market: 'bg-amber-100 text-amber-700'
}

function deptLabel(dept: string): string {
  const entry = deptLabels[dept]
  return entry ? t(entry[0], entry[1]) : dept
}

const data = computed<TreeNode>(() => ({
  key: 'ceo',
  dept: 'exec',
  personName: t('林晓', 'Lin Xiao'),
  role: t('首席执行官', 'Chief Executive Officer'),
  initials: 'LX',
  color: '#0f766e',
  children: [
    {
      key: 'cto',
      dept: 'rd',
      personName: t('周明', 'Zhou Ming'),
      role: t('技术负责人', 'Head of Engineering'),
      initials: 'ZM',
      color: '#2563eb',
      children: [
        {
          key: 'fe',
          dept: 'rd',
          personName: t('陈晨', 'Chen Chen'),
          role: t('前端负责人', 'Frontend Lead'),
          initials: 'CC',
          color: '#0ea5e9'
        },
        {
          key: 'be',
          dept: 'rd',
          personName: t('吴凡', 'Wu Fan'),
          role: t('后端负责人', 'Backend Lead'),
          initials: 'WF',
          color: '#6366f1'
        }
      ]
    },
    {
      key: 'cmo',
      dept: 'market',
      personName: t('苏雅', 'Su Ya'),
      role: t('市场负责人', 'Head of Marketing'),
      initials: 'SY',
      color: '#d97706',
      children: [
        {
          key: 'brand',
          dept: 'market',
          personName: t('高远', 'Gao Yuan'),
          role: t('品牌经理', 'Brand Manager'),
          initials: 'GY',
          color: '#f59e0b'
        },
        {
          key: 'channel',
          dept: 'market',
          personName: t('何静', 'He Jing'),
          role: t('渠道经理', 'Channel Manager'),
          initials: 'HJ',
          color: '#f97316'
        }
      ]
    }
  ]
}))
</script>
