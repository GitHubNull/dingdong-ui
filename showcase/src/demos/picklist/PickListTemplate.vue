<template>
  <div class="space-y-2">
    <GPickList v-model="experts" data-key="name" scroll-height="20rem" breakpoint="1400px">
      <template #sourceheader>
        <span class="ml-1.5">{{ t('候选专家', 'Candidate Experts') }}</span>
      </template>
      <template #targetheader>
        <span class="ml-1.5">{{ t('评审组', 'Review Board') }}</span>
      </template>
      <template #option="{ option, selected }">
        <div class="flex w-full min-w-0 items-center gap-3 p-1">
          <GAvatar :src="option.avatar" :size="36" />
          <div class="flex min-w-0 flex-1 flex-col">
            <span class="text-sm font-medium truncate">{{ option.name }}</span>
            <span class="text-sm" :class="selected ? 'text-inherit' : 'text-gray-500'">
              {{ t(option.roleZh, option.roleEn) }}
            </span>
          </div>
          <span class="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
            <RiBriefcaseLine size="12" />
            {{ t(option.deptZh, option.deptEn) }}
          </span>
        </div>
      </template>
    </GPickList>
    <p class="text-xs text-gray-500 tabular-nums">
      {{ t('候选', 'Candidates') }} {{ experts[0].length }} · {{ t('评审', 'Reviewing') }} {{ experts[1].length }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template：option 插槽以卡片渲染头像、姓名、职位与部门徽标，选中时职位文字跟随选中色；sourceheader / targetheader 继续定制标题。', 'Official Template: the option slot renders an avatar card with name, position and department badge; the position text follows the selected color. sourceheader / targetheader stay customizable.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RiBriefcaseLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GAvatar, GPickList } from '../../../../src/components/ui/display/index.ts'
import { avatarImage } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Expert {
  name: string
  roleZh: string
  roleEn: string
  deptZh: string
  deptEn: string
  avatar: string
}

const experts = ref<Expert[][]>([
  [
    { name: 'Amy Elsner', roleZh: '交互设计专家', roleEn: 'Interaction Design Lead', deptZh: '设计', deptEn: 'Design', avatar: avatarImage(0) },
    { name: 'Bernardo Dominic', roleZh: '前端性能专家', roleEn: 'Frontend Performance Lead', deptZh: '研发', deptEn: 'R&D', avatar: avatarImage(1) },
    { name: 'Onyama Limba', roleZh: '用户研究专家', roleEn: 'User Research Lead', deptZh: '设计', deptEn: 'Design', avatar: avatarImage(2) },
    { name: 'Stephen Shaw', roleZh: '应用安全专家', roleEn: 'Application Security Lead', deptZh: '安全', deptEn: 'Security', avatar: avatarImage(3) },
    { name: 'Elwin Sharvill', roleZh: '数据平台专家', roleEn: 'Data Platform Lead', deptZh: '数据', deptEn: 'Data', avatar: avatarImage(4) },
    { name: 'Ioni Bowcher', roleZh: '云原生专家', roleEn: 'Cloud Native Lead', deptZh: '基础架构', deptEn: 'Infra', avatar: avatarImage(5) },
    { name: 'Ivan Magalhaes', roleZh: '视觉设计专家', roleEn: 'Visual Design Lead', deptZh: '设计', deptEn: 'Design', avatar: avatarImage(6) },
    { name: 'Xuxue Feng', roleZh: '系统架构专家', roleEn: 'System Architect', deptZh: '研发', deptEn: 'R&D', avatar: avatarImage(7) }
  ],
  []
])
</script>
