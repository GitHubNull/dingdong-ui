<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('右键任意行弹出菜单；context-menu 模式下行点击不改变选择。', 'Right-click any row to open the menu; context-menu mode disables row selection on click.') }}</span>
      <span>{{ message || t('当前未操作', 'No action yet') }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:context-menu-selection="contextNode"
      :value="nodes"
      context-menu
      row-hover
      :table-style="{ minWidth: '50rem' }"
      @row-contextmenu="onRowContextMenu"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>

    <div
      v-if="menuVisible"
      class="fixed z-30 w-44 rounded-md border border-slate-200 bg-white py-1 text-sm shadow-lg"
      :style="{ left: menuX + 'px', top: menuY + 'px' }"
      role="menu"
      @click.stop
    >
      <p class="m-0 truncate px-3 py-1 text-xs text-slate-500">{{ contextNode?.name }}</p>
      <button type="button" class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-slate-700 hover:bg-slate-100" role="menuitem" @click="viewNode">
        <DdEye size="14" />
        {{ t('查看', 'View') }}
      </button>
      <button type="button" class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-red-600 hover:bg-red-50" role="menuitem" @click="deleteNode">
        <DdDelete size="14" />
        {{ t('删除', 'Delete') }}
      </button>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 ContextMenu：context-menu + @row-contextmenu 获取指针坐标，v-model:context-menu-selection 记录当前节点，菜单自绘为 fixed 浮层（点击空白或 Esc 关闭），删除即时写回 value。', 'Official ContextMenu: context-menu + @row-contextmenu provide the pointer position, v-model:context-menu-selection tracks the node, the menu is a fixed overlay (closes on outside click or Esc), and Delete writes back to value immediately.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { DdDelete, DdEye } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type BadgeVariant = 'warning' | 'info' | 'success' | 'secondary'
function typeVariant(type: string): BadgeVariant {
  if (type === '文件夹') return 'warning'
  if (type === '文档' || type === '表格') return 'info'
  if (type === '设计稿' || type === '图片' || type === '代码') return 'success'
  return 'secondary'
}

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })
const contextNode = ref<TreeNode | null>(null)
const menuVisible = ref(false)
const menuX = ref(0)
const menuY = ref(0)
const message = ref('')

function onRowContextMenu(event: { originalEvent: MouseEvent; node: TreeNode }): void {
  event.originalEvent.preventDefault()
  menuX.value = Math.min(event.originalEvent.clientX, window.innerWidth - 190)
  menuY.value = Math.min(event.originalEvent.clientY, window.innerHeight - 130)
  menuVisible.value = true
}

function closeMenu(): void {
  menuVisible.value = false
}

function viewNode(): void {
  if (contextNode.value) {
    message.value = t(`查看：${contextNode.value.name}`, `View: ${contextNode.value.name}`)
  }
  closeMenu()
}

function deleteNode(): void {
  if (contextNode.value) {
    const name = contextNode.value.name
    nodes.value = removeNode(nodes.value, String(contextNode.value.key))
    message.value = t(`已删除：${name}`, `Deleted: ${name}`)
  }
  closeMenu()
}

function removeNode(list: TreeNode[], key: string): TreeNode[] {
  return list
    .filter(item => String(item.key) !== key)
    .map(item => (item.children?.length ? { ...item, children: removeNode(item.children, key) } : item))
}

function onWindowClick(): void {
  closeMenu()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeMenu()
}

onMounted(() => {
  window.addEventListener('click', onWindowClick)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('click', onWindowClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>
