<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-gray-600">{{ t('类型', 'Type') }}</span>
        <button
          v-for="item in types"
          :key="item.value"
          type="button"
          :class="type === item.value ? btnActiveClass : btnClass"
          @click="type = item.value"
        >
          {{ t(item.zh, item.en) }}
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-gray-600">{{ t('尺寸', 'Size') }}</span>
        <button
          v-for="item in sizes"
          :key="item.value"
          type="button"
          :class="size === item.value ? btnActiveClass : btnClass"
          @click="size = item.value"
        >
          {{ item.value }}
        </button>
      </div>
    </div>

    <div class="rounded-xl border border-dashed border-gray-300 bg-gray-50/60">
      <template v-if="items.length > 0">
        <ul class="divide-y divide-gray-200 px-4">
          <li v-for="item in items" :key="item.id" class="flex items-center justify-between gap-3 py-3 text-sm">
            <span class="text-gray-700">{{ t(item.zh, item.en) }}</span>
            <span class="font-mono text-xs text-gray-400">#{{ item.id }}</span>
          </li>
        </ul>
        <div class="border-t border-gray-200 p-3 text-right">
          <button type="button" :class="btnClass" @click="clear">{{ t('清空数据', 'Clear data') }}</button>
        </div>
      </template>
      <GEmpty v-else :type="type" :size="size" :description="description">
        <template #actions>
          <button type="button" :class="btnActiveClass" @click="restore">{{ t('重新加载', 'Reload') }}</button>
        </template>
      </GEmpty>
    </div>

    <p class="text-xs text-gray-400">
      {{ t('清空列表后由 type 切换语义图标与配色，actions 插槽承载恢复操作。', 'After clearing the list, type switches the semantic icon and colors, and the actions slot carries the restore action.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GEmpty } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type EmptyType = 'default' | 'search' | 'network' | 'permission' | 'error'
type EmptySize = 'small' | 'medium' | 'large'

const types = [
  { value: 'default', zh: '默认', en: 'Default' },
  { value: 'search', zh: '搜索', en: 'Search' },
  { value: 'network', zh: '网络', en: 'Network' },
  { value: 'permission', zh: '权限', en: 'Permission' },
  { value: 'error', zh: '错误', en: 'Error' }
] as const

const sizes = [{ value: 'small' }, { value: 'medium' }, { value: 'large' }] as const

const type = ref<EmptyType>('default')
const size = ref<EmptySize>('medium')

const seedItems = [
  { id: 'log-1', zh: '登录审计记录', en: 'Login audit record' },
  { id: 'log-2', zh: '权限变更记录', en: 'Permission change record' },
  { id: 'log-3', zh: '数据导出记录', en: 'Data export record' }
]
const items = ref([...seedItems])

const description = computed(() => {
  switch (type.value) {
    case 'search':
      return t('未找到与「Vue」匹配的结果', 'No results matching "Vue"')
    case 'network':
      return t('网络连接失败，请检查后重试', 'Network connection failed, please try again')
    case 'permission':
      return t('当前账号无权访问该资源', 'This account has no permission to access the resource')
    case 'error':
      return t('数据加载出错了', 'Something went wrong while loading')
    default:
      return t('暂无数据，请稍后再试', 'No data yet, please try again later')
  }
})

function clear(): void {
  items.value = []
}

function restore(): void {
  items.value = [...seedItems]
}
</script>
