<template>
  <div class="space-y-2">
    <GDataTable
      v-model:first="first"
      v-model:rows="pageSize"
      v-model:filters="filters"
      :value="rows"
      data-key="id"
      paginator
      :rows-per-page-options="[5, 10, 20]"
      :global-filter-fields="globalFilterFields"
      row-hover
      striped-rows
      :table-style="{ minWidth: '52rem' }"
    >
      <template #header>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-medium">{{ t('表结构预览', 'Schema preview') }}</span>
          <div class="w-60 max-w-full">
            <GInput
              v-model="globalQuery"
              :placeholder="t('按 id / email / plan 过滤', 'Filter by id, email or plan')"
              clearable
            />
          </div>
          <span class="text-xs text-gray-500">{{ t('共', 'Total') }} {{ rows.length }} {{ t('行', 'rows') }}</span>
          <div class="flex-1" />
          <button type="button" :class="btnActiveClass" @click="openCreate">
            {{ t('新建', 'New row') }}
          </button>
        </div>
        <p class="mt-1 text-xs text-gray-500">{{ lastAction || t('新建/编辑在弹窗中完成，id 与 created_at 自动生成。', 'Create/edit in a dialog; id and created_at are generated automatically.') }}</p>
      </template>

      <GColumn field="id" header="id · int8" sortable data-type="numeric" :style="{ width: '5.5rem' }" />
      <GColumn field="created_at" header="created_at · timestamptz" sortable :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <span class="font-mono text-xs text-gray-600">{{ data.created_at }}</span>
        </template>
      </GColumn>
      <GColumn field="email" header="email · text" sortable :style="{ minWidth: '14rem' }" />
      <GColumn field="plan" header="plan · text" sortable :style="{ width: '7rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="planBadgeClass[data.plan]">{{ data.plan }}</span>
        </template>
      </GColumn>
      <GColumn :header="t('操作', 'Actions')" :style="{ width: '11rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-1.5">
            <template v-if="confirmId === data.id">
              <button type="button" :class="actionDangerClass" @click="removeRow(data)">
                {{ t('确认删除', 'Confirm') }}
              </button>
              <button type="button" :class="actionBtnClass" @click="confirmId = null">{{ t('取消', 'Cancel') }}</button>
            </template>
            <template v-else>
              <button type="button" :class="actionBtnClass" @click="openEdit(data)">{{ t('编辑', 'Edit') }}</button>
              <button type="button" :class="actionDangerClass" @click="confirmId = data.id">
                {{ t('删除', 'Delete') }}
              </button>
            </template>
          </div>
        </template>
      </GColumn>

      <template #empty>
        <div class="py-10 text-center text-sm text-gray-500">
          {{ t('表为空，点击「新建」插入一行。', 'This table is empty. Click New row to insert one.') }}
        </div>
      </template>
    </GDataTable>

    <GModal
      v-model="editorOpen"
      :title="editingId === null ? t('新建记录', 'New row') : t('编辑记录', 'Edit row')"
      size="medium"
    >
      <div class="space-y-4">
        <label class="block">
          <span class="mb-1 block text-sm text-gray-600">email <span class="font-mono text-xs text-gray-400">text</span></span>
          <GInput v-model="draftEmail" placeholder="name@example.com" />
        </label>
        <label class="block">
          <span class="mb-1 block text-sm text-gray-600">plan <span class="font-mono text-xs text-gray-400">text</span></span>
          <GSelect v-model="draftPlan" :options="planOptions" :aria-label="t('套餐', 'Plan')" />
        </label>
        <p class="text-xs text-gray-500">
          {{ t('id 与 created_at 在保存时自动生成。', 'id and created_at are generated automatically on save.') }}
        </p>
        <p v-if="emailError" class="text-xs text-red-600">{{ emailError }}</p>
      </div>
      <template #footer>
        <button type="button" :class="btnClass" @click="editorOpen = false">{{ t('取消', 'Cancel') }}</button>
        <button
          type="button"
          :class="[btnActiveClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!canSave"
          @click="saveRow"
        >
          {{ t('保存', 'Save') }}
        </button>
      </template>
    </GModal>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Database Editor 的核心交互：全局过滤 + 新建/编辑弹窗（email + plan）+ 行内删除二段确认 + 分页；用 GModal 代替官方 Drawer，未含列菜单与列重排。', 'Official Database Editor core: global filter + create/edit dialog (email + plan) + inline two-step delete confirmation + pagination; GModal replaces the official Drawer, without column menu or reordering.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { GModal } from '../../../../src/components/ui/feedback/index.ts'
import { GInput, GSelect } from '../../../../src/components/ui/basic/index.ts'
import type { DataTableFilterMeta } from '../../../../src/components/ui/types/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface DatabaseRow {
  id: number
  created_at: string
  email: string
  plan: string
}

const names = [
  'amy', 'bernardo', 'asiya', 'ioni', 'stephen', 'xuxue', 'onyama', 'ivan',
  'anna', 'elwin', 'kadir', 'mira', 'leon', 'priya', 'tomas', 'nadia'
]
const planValues = ['free', 'pro', 'team']
const planOptions = planValues.map(value => ({ label: value, value }))
const planBadgeClass: Record<string, string> = {
  free: 'bg-slate-100 text-slate-600',
  pro: 'bg-blue-100 text-blue-700',
  team: 'bg-violet-100 text-violet-700'
}
const globalFilterFields = ['id', 'created_at', 'email', 'plan']
const actionBtnClass = 'rounded border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-100'
const actionDangerClass = 'rounded border border-red-300 bg-white px-2 py-0.5 text-xs text-red-600 hover:bg-red-50'

function createdAtFor(id: number): string {
  const month = String(((id - 1) % 12) + 1).padStart(2, '0')
  const day = String(((id - 1) % 27) + 1).padStart(2, '0')
  const minute = String((id * 7) % 60).padStart(2, '0')
  return `2026-${month}-${day} 09:${minute}:00+00`
}

const rows = ref<DatabaseRow[]>(
  names.map((name, index) => ({
    id: index + 1,
    created_at: createdAtFor(index + 1),
    email: `${name}@acme.dev`,
    plan: planValues[index % planValues.length]
  }))
)

const filters = ref<DataTableFilterMeta>({ global: { value: null, matchMode: 'contains' } })
const globalQuery = computed({
  get: () => String(filters.value.global?.value ?? ''),
  set: (value: string) => {
    filters.value = { ...filters.value, global: { value: value || null, matchMode: 'contains' } }
  }
})
const first = ref(0)
const pageSize = ref(5)
const lastAction = ref('')
const confirmId = ref<number | null>(null)

const editorOpen = ref(false)
const editingId = ref<number | null>(null)
const draftEmail = ref('')
const draftPlan = ref('free')

const emailError = computed(() => {
  const value = draftEmail.value.trim()
  if (!value) return t('邮箱不能为空。', 'Email is required.')
  if (!value.includes('@')) return t('邮箱格式不正确。', 'Email format is invalid.')
  return ''
})
const canSave = computed(() => emailError.value === '')

watch(globalQuery, () => {
  first.value = 0
})

function openCreate(): void {
  editingId.value = null
  draftEmail.value = ''
  draftPlan.value = 'free'
  confirmId.value = null
  editorOpen.value = true
}

function openEdit(row: DatabaseRow): void {
  editingId.value = row.id
  draftEmail.value = row.email
  draftPlan.value = row.plan
  confirmId.value = null
  editorOpen.value = true
}

function saveRow(): void {
  if (!canSave.value) return
  const email = draftEmail.value.trim()
  if (editingId.value !== null) {
    const id = editingId.value
    rows.value = rows.value.map(row => (row.id === id ? { ...row, email, plan: draftPlan.value } : row))
    lastAction.value = `#${id} ${t('已更新', 'updated')}：${email} · ${draftPlan.value}`
  } else {
    const nextId = rows.value.reduce((max, row) => Math.max(max, row.id), 0) + 1
    rows.value = [
      ...rows.value,
      { id: nextId, created_at: createdAtFor(nextId), email, plan: draftPlan.value }
    ]
    first.value = Math.max(0, Math.floor((rows.value.length - 1) / pageSize.value) * pageSize.value)
    lastAction.value = `#${nextId} ${t('已创建', 'created')}：${email} · ${draftPlan.value}`
  }
  editorOpen.value = false
}

function removeRow(row: DatabaseRow): void {
  rows.value = rows.value.filter(item => item.id !== row.id)
  confirmId.value = null
  if (first.value > 0 && first.value >= rows.value.length - 1) {
    first.value = Math.max(0, first.value - pageSize.value)
  }
  lastAction.value = `#${row.id} ${t('已删除', 'deleted')}：${row.email}`
}
</script>
