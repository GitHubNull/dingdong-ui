<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" :class="btnClass" class="inline-flex items-center gap-1" @click="toggleAll">
        <DdClose v-if="isAllSelected" size="14" />
        <DdCheckCircle v-else size="14" />
        {{ isAllSelected ? t('取消全选', 'Unselect all') : t('全选', 'Select all') }}
      </button>
      <span class="text-xs text-slate-500">
        {{ t('已选', 'Selected') }} {{ checkedCount }} / {{ total }}
      </span>
      <span v-if="isSomeSelected" class="text-xs text-slate-400">
        {{ t('（含半选父节点）', '(partial parents included)') }}
      </span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        :value="nodes"
        selection-mode="checkbox"
        :aria-label="t('全选文件树', 'Select-all file tree')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Select All：官方在 header 放复选按钮，这里改为外部按钮，按下时遍历 collectKeys 写入全部节点 key。', 'Official Select All: the official header checkbox is replaced by an external button that writes every collected node key.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdCheckCircle, DdClose } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { btnClass, collectKeys, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true, '1': true })
const selectionKeys = ref<TreeSelectionKeys>({})

const allKeys = computed(() => collectKeys(nodes.value))
const total = computed(() => allKeys.value.length)
const checkedCount = computed(
  () => Object.values(selectionKeys.value).filter(entry => entry?.checked).length
)
const isAllSelected = computed(
  () => total.value > 0 && allKeys.value.every(key => selectionKeys.value[key]?.checked)
)
const isSomeSelected = computed(
  () =>
    !isAllSelected.value &&
    (checkedCount.value > 0 ||
      Object.values(selectionKeys.value).some(entry => entry?.partialChecked))
)

function toggleAll(): void {
  if (isAllSelected.value) {
    selectionKeys.value = {}
    return
  }
  const next: TreeSelectionKeys = {}
  for (const key of allKeys.value) {
    next[key] = { checked: true, partialChecked: false }
  }
  selectionKeys.value = next
}
</script>
