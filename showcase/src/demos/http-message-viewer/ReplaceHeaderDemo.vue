<template>
  <div class="demo-http-replace">
    <div class="demo-http-replace__nav">
      <button
        type="button"
        class="demo-http-replace__nav-btn"
        :class="{ 'demo-http-replace__nav-btn--active': mode === 'replace' }"
        data-testid="demo-mode-replace"
        @click="mode = 'replace'"
      >
        报文搜索替换（直接改报文并 emit）
      </button>
      <button
        type="button"
        class="demo-http-replace__nav-btn"
        :class="{ 'demo-http-replace__nav-btn--active': mode === 'header' }"
        data-testid="demo-mode-header"
        @click="mode = 'header'"
      >
        Header / Body 折叠、低价值头与时间本地化
      </button>
    </div>

    <template v-if="mode === 'replace'">
      <div class="demo-http-replace__viewer">
        <GHttpMessageViewer
          v-model:request="request"
          panels="request"
          view="raw"
          :editable="true"
          :search-defaults="{ caseSensitive: false, regex: false, wholeWord: false }"
        />
      </div>
      <p class="demo-hint">
        底部搜索栏展开后，齿轮菜单可开关「大小写敏感 / 正则 / 全字匹配（wholeWord）」；下方替换行支持「全文 / 选区」范围切换、替换上一个、替换下一个、替换当前与全部替换（正则模式支持 $1 捕获组）。
      </p>
      <div class="demo-http-replace__actions">
        <button type="button" class="demo-btn" data-testid="demo-reset-req" @click="resetRequest">还原示例报文</button>
        <span class="demo-meta" data-testid="demo-update-count">已接收 update:request 次数：{{ updateCount }}</span>
      </div>
      <pre class="demo-http-replace__preview" data-testid="demo-req-preview">{{ request.content }}</pre>
    </template>

    <template v-else>
      <div class="demo-http-replace__bar">
        <label class="demo-label">追加低价值头（逗号分隔）</label>
        <input v-model="extraHeadersText" class="demo-input" data-testid="demo-extra-noise" placeholder="如 X-Trace-App" />
        <label class="demo-label">
          <input v-model="overrideNoise" type="checkbox" /> 用自定义清单覆盖默认低价值头列表
        </label>
      </div>
      <div class="demo-http-replace__bar">
        <label class="demo-label">时间格式 dateFormat</label>
        <input v-model="dateFormat" class="demo-input demo-input--wide" data-testid="demo-date-format" />
        <span class="demo-meta">点工具条「时间本地化」开关切换原始 GMT / 本地时区显示，只改显示不改数据</span>
      </div>
      <div class="demo-http-replace__viewer">
        <GHttpMessageViewer
          :response="prettyResponse"
          panels="response"
          view="pretty"
          response-view="pretty"
          :editable="false"
          :header-view-options="headerViewOptions"
        />
      </div>
      <p class="demo-hint">工具条可分别收缩/伸展 Header（首行状态行保留）与 Body，Body 内 JSON 节点仍可单独折叠，也可用「全部展开 / 全部折叠」一键控制节点。</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'
import type { HttpHeaderViewOptions } from '../../../../src/components/ui/display/httpUtils/httpTypes'

const INITIAL_REQUEST =
  'POST /api/search HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\nConnection: keep-alive\r\n\r\n' +
  'foo bar foo-bar foobar\nid=12 id=34 id=56\nfoo Foo foo'

const mode = ref<'replace' | 'header'>('replace')
const request = ref<{ content: string }>({ content: INITIAL_REQUEST })
const updateCount = ref(0)
watch(request, () => { updateCount.value += 1 }, { deep: true })

function resetRequest() {
  request.value = { content: INITIAL_REQUEST }
}

const RAW_RESPONSE = [
  'HTTP/1.1 200 OK',
  'Content-Type: application/json',
  'Connection: keep-alive',
  'Sec-Fetch-Site: cross-site',
  'X-Trace-App: order-service',
  'Cookie: sid=abc123',
  'Date: Wed, 23 Dec 2026 14:00:00 GMT',
  'Last-Modified: Tue, 22 Dec 2026 09:30:15 GMT',
  '',
  '{"code":0,"data":{"items":[{"id":1,"name":"示例商品"}],"total":1}}'
].join('\r\n')

const extraHeadersText = ref('')
const overrideNoise = ref(false)
const dateFormat = ref('YYYY-MM-DD HH:mm:ss.SSSS')
const prettyResponse = ref({ content: RAW_RESPONSE, contentType: 'application/json' })

const headerViewOptions = computed<HttpHeaderViewOptions>(() => {
  const extras = extraHeadersText.value.split(',').map(s => s.trim()).filter(Boolean)
  return {
    extraNoiseHeaders: extras,
    defaultNoiseHeaders: overrideNoise.value ? ['x-trace-app', 'connection'] : undefined,
    dateFormat: dateFormat.value || 'YYYY-MM-DD HH:mm:ss.SSSS'
  }
})
</script>

<style scoped>
.demo-http-replace {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-http-replace__nav,
.demo-http-replace__bar,
.demo-http-replace__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.demo-http-replace__nav-btn,
.demo-btn {
  padding: 4px 10px;
  font-size: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  cursor: pointer;
}
.demo-http-replace__nav-btn--active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}
.demo-http-replace__viewer {
  height: 420px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}
.demo-http-replace__preview {
  margin: 0;
  padding: 8px 10px;
  max-height: 140px;
  overflow: auto;
  font-size: 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  white-space: pre-wrap;
  word-break: break-all;
}
.demo-hint,
.demo-label,
.demo-meta {
  margin: 0;
  font-size: 12px;
  color: #6b7280;
}
.demo-input {
  padding: 4px 8px;
  font-size: 12px;
  width: 180px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  color: #1f2937;
}
.demo-input--wide {
  width: 220px;
}
</style>
