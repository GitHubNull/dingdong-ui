<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-medium">{{ t('已选', 'Selected') }}</span>
        <span
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          :class="selected.length ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'"
        >{{ selected.length }}</span>
        <span v-if="selected.length" class="text-xs text-gray-500">
          {{ t('合计', 'Total') }} <span class="font-semibold text-gray-900">¥{{ totalValue.toFixed(2) }}</span>
        </span>
        <span v-if="lastAction" class="text-xs text-blue-700">{{ lastAction }}</span>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="removeSelected"
        >
          {{ t('删除所选', 'Delete') }}
        </button>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="addToCart"
        >
          {{ t('加入购物车', 'Add to cart') }}
        </button>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="clearSelection"
        >
          {{ t('清除选择', 'Clear') }}
        </button>
        <button type="button" :class="btnClass" @click="resetRows">{{ t('重置数据', 'Reset data') }}</button>
      </div>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('普通点击会把选择替换为该行；按住 Ctrl（macOS 为 Cmd）点击可切换该行。鼠标操作不处理 Shift 区间，键盘演示提供 Shift+↑/↓ 区间选择。', 'A plain click replaces the selection with that row; Ctrl (Cmd on macOS) + Click toggles a row. Mouse range selection with Shift is not handled; the Keyboard demo covers Shift+Up/Down ranges.') }}
    </p>

    <GDataTable
      v-model:selection="selected"
      :value="rows"
      data-key="id"
      selection-mode="multiple"
      :meta-key-selection="true"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ minWidth: '13rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-white shadow"
              :class="data.tone"
              aria-hidden="true"
            >
              {{ initials(data.name) }}
            </span>
            <div class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.code }}</span>
            </div>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" :style="{ width: '6rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="inventoryBadgeClass[data.inventoryStatus]">
            {{ inventoryLabel(data.inventoryStatus) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Multiple：selection-mode="multiple" + meta-key-selection，行点击多选；已选条数、合计金额、删除 / 加购 / 清除按钮均实时联动。', 'Official Multiple: selection-mode="multiple" + meta-key-selection with row-click multi selection; count, total value and delete / cart / clear actions stay in sync.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  btnClass,
  createProducts,
  INVENTORY_LABEL,
  initials,
  inventoryBadgeClass,
  type InventoryStatus,
  type ProductItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const rows = ref<ProductItem[]>(createProducts(8))
const selected = ref<ProductItem[]>([])
const lastAction = ref('')

const totalValue = computed(() => selected.value.reduce((sum, item) => sum + item.price, 0))

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}

function removeSelected(): void {
  const count = selected.value.length
  const ids = new Set(selected.value.map(item => item.id))
  rows.value = rows.value.filter(item => !ids.has(item.id))
  selected.value = []
  lastAction.value = t(`已删除 ${count} 行商品`, `Deleted ${count} row(s)`)
}

function addToCart(): void {
  const count = selected.value.length
  lastAction.value = t(`已将 ${count} 件商品加入购物车（演示）`, `Added ${count} item(s) to cart (demo)`)
}

function clearSelection(): void {
  selected.value = []
  lastAction.value = t('已清除选择', 'Selection cleared')
}

function resetRows(): void {
  rows.value = createProducts(8)
  selected.value = []
  lastAction.value = ''
}
</script>
