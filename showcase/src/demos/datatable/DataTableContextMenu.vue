<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('右键任意行打开菜单', 'Right-click any row to open the menu') }}：{{ lastAction || '—' }}
    </p>
    <GDataTable
      v-model:context-menu-selection="contextRow"
      :value="products"
      data-key="id"
      context-menu
      row-hover
      striped-rows
      :table-style="{ minWidth: '48rem' }"
      @row-contextmenu="onRowContextmenu"
    >
      <template #header>
        <span class="text-sm font-medium">{{ t('商品列表（右键操作）', 'Products (right-click actions)') }}</span>
      </template>
      <GColumn field="id" :header="t('编号', 'Id')" data-type="numeric" :style="{ width: '5rem' }" />
      <GColumn field="code" :header="t('编码', 'Code')" :style="{ width: '7rem' }" />
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '12rem' }" />
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ width: '7rem' }">
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ width: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>

    <Teleport to="body">
      <div
        v-if="menu.visible"
        class="fixed inset-0 z-[60]"
        @click="closeMenu"
        @contextmenu.prevent="closeMenu"
      >
        <div
          class="absolute w-36 rounded border border-gray-200 bg-white py-1 shadow-lg"
          role="menu"
          :style="{ left: `${menu.x}px`, top: `${menu.y}px` }"
        >
          <p class="truncate border-b border-gray-100 px-3 py-1 text-xs text-gray-500">
            {{ menu.row?.name }}
          </p>
          <button type="button" class="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100" @click="runAction('view')">
            {{ t('查看', 'View') }}
          </button>
          <button type="button" class="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100" @click="runAction('edit')">
            {{ t('编辑', 'Edit') }}
          </button>
          <button
            type="button"
            class="block w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
            @click="runAction('delete')"
          >
            {{ t('删除', 'Delete') }}
          </button>
        </div>
      </div>
    </Teleport>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Context Menu：context-menu + v-model:contextMenuSelection，@row-contextmenu 用 originalEvent 坐标定位自绘菜单；点击外部关闭，「删除」会真实移除该行。', 'Official Context Menu: context-menu + v-model:contextMenuSelection; @row-contextmenu positions the custom menu from originalEvent; click outside to close and Delete actually removes the row.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { ContextMenuEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>(createProducts(8))
const contextRow = ref<ProductItem | null>(null)
const lastAction = ref('')
const menu = ref({ visible: false, x: 0, y: 0, row: null as ProductItem | null })

function onRowContextmenu(event: ContextMenuEvent): void {
  const original = event.originalEvent as MouseEvent
  menu.value = {
    visible: true,
    x: Math.min(original.clientX, window.innerWidth - 160),
    y: Math.min(original.clientY, window.innerHeight - 140),
    row: event.data as ProductItem
  }
  lastAction.value = `${t('右键', 'Context')}：${menu.value.row.name}（${menu.value.row.code}）`
}

function closeMenu(): void {
  menu.value.visible = false
}

function runAction(action: 'view' | 'edit' | 'delete'): void {
  const row = menu.value.row
  if (!row) return
  if (action === 'view') {
    lastAction.value = `${t('查看', 'View')}：${row.name} · ${t('库存', 'Stock')} ${row.quantity} · ${t('评分', 'Rating')} ${row.rating}`
  } else if (action === 'edit') {
    lastAction.value = `${t('编辑', 'Edit')}：${row.name} · ${t('当前价格', 'Current price')} ￥${row.price.toFixed(2)}`
  } else {
    products.value = products.value.filter(item => item.id !== row.id)
    contextRow.value = null
    lastAction.value = `${t('删除', 'Delete')}：${row.name}（${t('剩余', 'remaining')} ${products.value.length}）`
  }
  closeMenu()
}
</script>
