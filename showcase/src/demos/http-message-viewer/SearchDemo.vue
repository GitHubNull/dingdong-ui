<template>
  <div class="demo-http-search">
    <div class="demo-http-search__viewer">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :search-defaults="{ caseSensitive: false, regex: false, wholeWord: false }"
        @search-state="onSearchState"
      />
    </div>
    <p class="demo-hint">
      底部细条点击或悬停展开搜索栏，图钉固定；Ctrl+F 快捷打开。右键报文弹出编解码环形菜单；美化视图点折叠节点后右键可 JSONPath/XPath 筛选。
      <span v-if="searchInfo">　{{ searchInfo }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'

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

const searchInfo = ref('')
function onSearchState(state: { query: string; matchCount: number; activeIndex: number }, kind: string) {
  searchInfo.value = state.query
    ? `[${kind}] “${state.query}”：${state.activeIndex + 1}/${state.matchCount}`
    : ''
}
</script>

<style scoped>
.demo-http-search {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 420px;
}
.demo-http-search__viewer {
  flex: 1;
  min-height: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}
.demo-hint {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}
</style>
