<template>
  <div class="space-y-2">
    <GPickList
      v-model="members"
      v-model:selection="selection"
      data-key="name"
      breakpoint="1400px"
      scroll-height="20rem"
    >
      <template #sourceheader>
        <div class="flex items-center justify-between gap-2">
          <span class="ml-1.5">{{ t('可选成员', 'Available Members') }}</span>
          <span class="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600">
            {{ members[0].length }}
          </span>
        </div>
      </template>
      <template #targetheader>
        <div class="flex items-center justify-between gap-2">
          <span class="ml-1.5">{{ t('团队成员', 'Team Members') }}</span>
          <span class="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600">
            {{ members[1].length }}
          </span>
        </div>
      </template>
      <template #option="{ option }">
        <div class="flex items-center gap-3 w-full min-w-0">
          <GAvatar :src="option.avatar" :size="28" />
          <div class="flex flex-col min-w-0">
            <span class="text-sm font-medium truncate">{{ option.name }}</span>
            <span class="text-xs opacity-70 truncate">{{ t(option.roleZh, option.roleEn) }}</span>
          </div>
          <span class="ml-auto shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
            {{ t(option.deptZh, option.deptEn) }}
          </span>
        </div>
      </template>
    </GPickList>
    <div class="flex flex-wrap items-center gap-2">
      <GButton variant="secondary" size="sm" :disabled="members[0].length === 0" @click="moveAllIn">
        {{ t('全部移入团队', 'Move all in') }}
      </GButton>
      <GButton variant="secondary" size="sm" :disabled="members[1].length === 0" @click="clearTeam">
        {{ t('清空团队', 'Clear team') }}
      </GButton>
      <span class="text-xs text-gray-500 tabular-nums">
        {{ t('可选', 'Available') }} {{ members[0].length }} · {{ t('已入队', 'In team') }} {{ members[1].length }}
      </span>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：双栏标题带实时计数；双箭头按钮与外置按钮均可全部移入，“清空团队”会把成员退回可选栏。', 'Official Basic: live counts in both headers; the double-arrow buttons and the external buttons move everyone; “Clear team” sends members back to the available list.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'
import { GAvatar, GPickList } from '../../../../src/components/ui/display/index.ts'
import { avatarImage } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Employee {
  name: string
  roleZh: string
  roleEn: string
  deptZh: string
  deptEn: string
  avatar: string
}

const members = ref<Employee[][]>([
  [
    { name: 'Amy Elsner', roleZh: '前端工程师', roleEn: 'Frontend Engineer', deptZh: '研发', deptEn: 'R&D', avatar: avatarImage(0) },
    { name: 'Asiya Javayant', roleZh: '产品经理', roleEn: 'Product Manager', deptZh: '产品', deptEn: 'Product', avatar: avatarImage(1) },
    { name: 'Onyama Limba', roleZh: 'UX 设计师', roleEn: 'UX Designer', deptZh: '设计', deptEn: 'Design', avatar: avatarImage(2) },
    { name: 'Anna Fali', roleZh: '测试工程师', roleEn: 'QA Engineer', deptZh: '质量', deptEn: 'Quality', avatar: avatarImage(3) },
    { name: 'Bernardo Dominic', roleZh: '后端工程师', roleEn: 'Backend Engineer', deptZh: '研发', deptEn: 'R&D', avatar: avatarImage(4) },
    { name: 'Elwin Sharvill', roleZh: '数据分析师', roleEn: 'Data Analyst', deptZh: '数据', deptEn: 'Data', avatar: avatarImage(5) },
    { name: 'Ioni Bowcher', roleZh: '运维工程师', roleEn: 'DevOps Engineer', deptZh: '基础架构', deptEn: 'Infra', avatar: avatarImage(6) },
    { name: 'Stephen Shaw', roleZh: '安全工程师', roleEn: 'Security Engineer', deptZh: '安全', deptEn: 'Security', avatar: avatarImage(7) },
    { name: 'Ivan Magalhaes', roleZh: 'UI 设计师', roleEn: 'UI Designer', deptZh: '设计', deptEn: 'Design', avatar: avatarImage(8) },
    { name: 'Xuxue Feng', roleZh: '架构师', roleEn: 'Architect', deptZh: '研发', deptEn: 'R&D', avatar: avatarImage(9) }
  ],
  []
])

const selection = ref<Employee[][]>([[], []])

function moveAllIn(): void {
  members.value = [[], [...members.value[1], ...members.value[0]]]
  selection.value = [[], []]
}

function clearTeam(): void {
  members.value = [[...members.value[0], ...members.value[1]], []]
  selection.value = [[], []]
}
</script>
