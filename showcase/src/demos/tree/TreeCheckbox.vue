<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-3 text-sm">
      <span class="text-slate-600">
        {{ t('已勾选', 'Checked') }}
        <span class="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">{{ checkedCount }}</span>
        / {{ total }}
      </span>
      <span v-if="partialCount" class="text-xs text-slate-500">
        {{ t('半选父节点', 'partial parents') }} {{ partialCount }}
      </span>
      <button
        type="button"
        :class="btnClass"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!checkedCount && !partialCount"
        @click="clearSelection"
      >
        {{ t('清除选择', 'Clear') }}
      </button>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        :value="nodes"
        selection-mode="checkbox"
        :aria-label="t('复选组织树', 'Checkbox organization tree')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Checkbox：勾选父节点级联全部后代并自动向上维护 checked / partialChecked 三态。', 'Official Checkbox: checking a parent cascades to descendants and maintains checked / partialChecked states upward.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { btnClass, collectKeys, createTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ hq: true })
const selectionKeys = ref<TreeSelectionKeys>({})

const total = computed(() => collectKeys(nodes.value).length)
const checkedCount = computed(
  () => Object.values(selectionKeys.value).filter(entry => entry?.checked).length
)
const partialCount = computed(
  () => Object.values(selectionKeys.value).filter(entry => entry?.partialChecked && !entry?.checked).length
)

function clearSelection(): void {
  selectionKeys.value = {}
}
</script>
