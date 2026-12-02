<template>
  <div class="space-y-2">
    <GPickList
      v-model="people"
      v-model:selection="selection"
      data-key="name"
      breakpoint="1400px"
      filter-by="name"
      show-source-filter
      show-target-filter
      :source-filter-placeholder="t('按姓名过滤可选成员', 'Filter available members')"
      :target-filter-placeholder="t('按姓名过滤团队成员', 'Filter team members')"
      scroll-height="20rem"
    >
      <template #sourceheader>
        <div class="flex flex-col">
          <span class="ml-1.5">{{ t('可选成员', 'Available Members') }}</span>
          <div class="flex items-center gap-2 px-1 py-1" @click.stop>
            <GCheckbox
              :model-value="isAllSourceSelected"
              :indeterminate="isSourceIndeterminate"
              tabindex="-1"
              @update:model-value="toggleAllSource"
            />
            <span class="text-xs text-gray-500">{{ t('全选', 'Select all') }}</span>
          </div>
        </div>
      </template>
      <template #targetheader>
        <div class="flex flex-col">
          <span class="ml-1.5">{{ t('团队成员', 'Team Members') }}</span>
          <div class="flex items-center gap-2 px-1 py-1" @click.stop>
            <GCheckbox
              :model-value="isAllTargetSelected"
              :indeterminate="isTargetIndeterminate"
              tabindex="-1"
              @update:model-value="toggleAllTarget"
            />
            <span class="text-xs text-gray-500">{{ t('全选', 'Select all') }}</span>
          </div>
        </div>
      </template>
      <template #option="{ option, selected }">
        <div class="flex items-center gap-2 w-full min-w-0">
          <GCheckbox :model-value="selected" tabindex="-1" class="pointer-events-none" aria-hidden="true" />
          <span class="truncate">{{ option.name }}</span>
          <span class="ml-auto shrink-0 text-xs opacity-70">{{ t(option.roleZh, option.roleEn) }}</span>
        </div>
      </template>
    </GPickList>
    <p class="text-xs text-gray-500 tabular-nums">
      {{ t('已选', 'Selected') }} · {{ t('左侧', 'Source') }} {{ selection[0].length }}/{{ people[0].length }}
      · {{ t('右侧', 'Target') }} {{ selection[1].length }}/{{ people[1].length }}
      · {{ t('合计', 'Total') }} {{ selection[0].length + selection[1].length }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Checkbox：表头全选复选框支持半选态；两侧过滤只影响显示，不会清空已选。', 'Official Checkbox: header select-all supports the indeterminate state; filtering only changes visibility and keeps the selection.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import { GPickList } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Person {
  name: string
  roleZh: string
  roleEn: string
}

const people = ref<Person[][]>([
  [
    { name: 'Amy Elsner', roleZh: '前端工程师', roleEn: 'Frontend Engineer' },
    { name: 'Asiya Javayant', roleZh: '产品经理', roleEn: 'Product Manager' },
    { name: 'Onyama Limba', roleZh: 'UX 设计师', roleEn: 'UX Designer' },
    { name: 'Anna Fali', roleZh: '测试工程师', roleEn: 'QA Engineer' },
    { name: 'Bernardo Dominic', roleZh: '后端工程师', roleEn: 'Backend Engineer' },
    { name: 'Elwin Sharvill', roleZh: '数据分析师', roleEn: 'Data Analyst' },
    { name: 'Ioni Bowcher', roleZh: '运维工程师', roleEn: 'DevOps Engineer' },
    { name: 'Stephen Shaw', roleZh: '安全工程师', roleEn: 'Security Engineer' },
    { name: 'Ivan Magalhaes', roleZh: 'UI 设计师', roleEn: 'UI Designer' }
  ],
  [
    { name: 'Xuxue Feng', roleZh: '架构师', roleEn: 'Architect' },
    { name: 'Zoe Chen', roleZh: '项目经理', roleEn: 'Project Manager' },
    { name: 'Marcus Webb', roleZh: '技术文档工程师', roleEn: 'Technical Writer' }
  ]
])

const selection = ref<Person[][]>([[], []])

const isAllSourceSelected = computed(
  () => people.value[0].length > 0 && selection.value[0].length === people.value[0].length
)
const isSourceIndeterminate = computed(
  () => selection.value[0].length > 0 && selection.value[0].length < people.value[0].length
)
const isAllTargetSelected = computed(
  () => people.value[1].length > 0 && selection.value[1].length === people.value[1].length
)
const isTargetIndeterminate = computed(
  () => selection.value[1].length > 0 && selection.value[1].length < people.value[1].length
)

function toggleAllSource(checked: boolean): void {
  selection.value = [checked ? [...people.value[0]] : [], selection.value[1]]
}

function toggleAllTarget(checked: boolean): void {
  selection.value = [selection.value[0], checked ? [...people.value[1]] : []]
}
</script>
