<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex items-center gap-1.5" data-testid="demo-search-shortcut">
        搜索快捷键（shortcut）
        <select v-model="shortcut" class="rounded border border-gray-300 px-1.5 py-1 text-xs">
          <option value="ctrl+f">ctrl+f（默认）</option>
          <option value="alt+f">alt+f</option>
          <option value="">空串（禁用快捷键）</option>
        </select>
      </label>
      <span class="text-gray-500">快捷键作用于当前面板并自动聚焦全选查询词；改选后可直接按键体验。</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :shortcut="shortcut"
        :search-defaults="{ caseSensitive: false, regex: false, wholeWord: false }"
        @search-state="onSearchState"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-search-log">
      {{ searchInfo || '在底部搜索栏输入关键词，此处实时显示 search-state 事件（查询词、匹配数与当前序号）。' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const request = {
  content: 'POST /api/login HTTP/1.1\r\nHost: auth.example.com\r\nContent-Type: application/x-www-form-urlencoded\r\n\r\nusername=admin&password=aGVsbG8gd29ybGQ%3D&token=%3Ctoken%3E'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({
    code: 0,
    data: {
      users: [
        { name: '张三', roles: ['admin'] },
        { name: '李四', roles: ['user'] }
      ]
    }
  })
}

const shortcut = ref('ctrl+f')
const searchInfo = ref('')
function onSearchState(state: { query: string; matchCount: number; activeIndex: number }, kind: string) {
  searchInfo.value = state.query
    ? `search-state：[${kind}] “${state.query}” → ${state.activeIndex + 1}/${state.matchCount}`
    : ''
}
</script>
