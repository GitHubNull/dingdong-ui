<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <label class="flex items-center gap-2 text-sm text-gray-600">
        <span>{{ t('跳到行号', 'Go to row') }}</span>
        <input
          v-model.number="target"
          type="number"
          name="virtual-target"
          min="1"
          :max="total"
          class="w-24"
          :class="inputClass"
        />
      </label>
      <button type="button" :class="btnActiveClass" @click="jump">{{ t('跳转', 'Jump') }}</button>
      <button type="button" :class="btnClass" @click="toTop">{{ t('回到顶部', 'Back to top') }}</button>
      <button type="button" :class="btnClass" @click="toBottom">{{ t('滚动到底部', 'Scroll to bottom') }}</button>
    </div>

    <GVirtualList
      ref="listRef"
      :items="items"
      item-key="id"
      :row-height="32"
      :height="320"
      class="rounded-xl border border-gray-200"
    >
      <template #row="{ item, index }">
        <div
          class="flex h-8 items-center gap-3 border-b border-gray-100 px-3 text-sm"
          :class="index % 2 === 0 ? 'bg-white' : 'bg-gray-50'"
        >
          <span class="w-14 text-right font-mono text-xs text-gray-400">{{ item.id }}</span>
          <span class="font-mono text-xs text-gray-700">{{ item.code }}</span>
          <span class="ml-auto text-xs text-gray-400">{{ item.owner }}</span>
        </div>
      </template>
    </GVirtualList>

    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-500">
      <span>
        {{ t(`共 ${total} 行，仅渲染可视区约 16–22 行`, `${total} rows in total, only about 16-22 rows are rendered`) }}
      </span>
      <span
        class="rounded-full px-2 py-0.5 font-medium"
        :class="following ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-500'"
      >
        {{ following ? t('已跟随到底部', 'Following bottom') : t('浏览中', 'Browsing') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GVirtualList } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface VirtualListApi {
  scrollToIndex: (index: number) => void
  scrollToBottom: () => void
  following: boolean
}

const total = 5000
const owners = ['Ada', 'Grace', 'Alan', 'Edsger']
const items = Array.from({ length: total }, (_, index) => ({
  id: index + 1,
  code: `TASK-${String(index + 1).padStart(4, '0')}`,
  owner: owners[index % owners.length] ?? 'Ada'
}))

const listRef = ref<VirtualListApi | null>(null)
const target = ref(2500)

const following = computed(() => listRef.value?.following ?? false)

function jump(): void {
  const requested = Number(target.value)
  const safe = Number.isFinite(requested) ? requested : 1
  const index = Math.min(Math.max(Math.round(safe) - 1, 0), total - 1)
  target.value = index + 1
  listRef.value?.scrollToIndex(index)
}

function toTop(): void {
  listRef.value?.scrollToIndex(0)
}

function toBottom(): void {
  listRef.value?.scrollToBottom()
}
</script>
