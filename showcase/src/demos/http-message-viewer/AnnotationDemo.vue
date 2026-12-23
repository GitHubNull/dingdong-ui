<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">当前视图：</span>
      <button
        v-for="item in VIEW_OPTIONS"
        :key="item.value"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="viewMode === item.value
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        :data-testid="`demo-ann-view-${item.value}`"
        @click="viewMode = item.value"
      >
        {{ item.label }}
      </button>
      <span class="mx-2 h-4 w-px bg-gray-200"></span>
      <label class="inline-flex cursor-pointer items-center gap-1.5">
        <input v-model="highlightable" type="checkbox" class="accent-blue-600" /> 允许选区高亮（highlightable）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5">
        <input v-model="bookmarkable" type="checkbox" class="accent-blue-600" /> 允许行号书签（bookmarkable）
      </label>
      <label class="inline-flex items-center gap-1.5">
        默认图标
        <select v-model="bookmarkIcon" class="rounded border border-gray-300 px-1.5 py-1 text-xs" data-testid="demo-ann-icon">
          <option v-for="icon in ICON_OPTIONS" :key="icon" :value="icon">{{ icon }}</option>
        </select>
      </label>
    </div>

    <div class="h-[410px] overflow-hidden rounded-lg border border-gray-200" data-testid="demo-ann-viewer-box">
      <GHttpMessageViewer
        v-model:highlights="highlights"
        v-model:bookmarks="bookmarks"
        :request="request"
        :response="response"
        :request-meta="{ method: 'POST', url: '/api/v1/auth/login', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
        layout="horizontal"
        :view="viewMode"
        :highlightable="highlightable"
        :bookmarkable="bookmarkable"
        :bookmark-icon="bookmarkIcon"
        :bookmark-color="bookmarkColor"
      />
    </div>

    <div class="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="font-medium text-gray-700">受控模型 JSON（可直接编辑后应用，模拟本地持久化回读）：</span>
        </div>
        <textarea
          v-model="jsonDraft"
          rows="6"
          spellcheck="false"
          class="w-full rounded-md border border-gray-300 bg-gray-50 p-2 font-mono text-xs text-gray-800 focus:border-blue-500 focus:outline-none"
          data-testid="demo-ann-json"
        ></textarea>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" class="rounded-md bg-blue-600 px-2.5 py-1 text-white hover:bg-blue-700" data-testid="demo-ann-apply" @click="applyJson">
            应用 JSON 到模型
          </button>
          <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-gray-700 hover:bg-gray-50" @click="syncJsonFromModel">
            从模型刷新 JSON
          </button>
          <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-gray-700 hover:bg-gray-50" @click="copyJson">
            复制 JSON
          </button>
          <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-gray-700 hover:bg-gray-50" data-testid="demo-ann-reset" @click="resetInitial">
            恢复初始标记
          </button>
        </div>
        <p v-if="feedback" class="m-0 text-xs text-blue-600" data-testid="demo-ann-feedback">{{ feedback }}</p>
      </div>

      <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs leading-6 text-gray-600">
        <p class="mb-1 font-semibold text-gray-800">操作指南与规格</p>
        <ul class="list-disc space-y-0.5 pl-4">
          <li><b>选区高亮</b>：在 Raw 或 Pretty 视图中用鼠标选中可打印文本，浮出色板提供 6 个常规色 + 6 个荧光色、自定义取色器、清除当前选区高亮与一键清空。</li>
          <li><b>行号书签</b>：点击左侧行号槽添加书签并弹出注释编辑器，可输入备注、切换 7 种图标与 6 种预设颜色、保存或删除；鼠标悬停已有书签图标会显示备注气泡。</li>
          <li><b>Hex 视图限制</b>：切到 Hex 后高亮浮窗与行号书签自动禁用（<code>highlightable</code> / <code>bookmarkable</code> 默认均为 true）。</li>
          <li><b>双面板隔离</b>：<code>highlights</code> 与 <code>bookmarks</code> 按 <code>{ request: [...], response: [...] }</code> 结构分别存储，当前模型统计：高亮 {{ countHighlights }} 段、书签 {{ countBookmarks }} 条。</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpViewerHighlights, HttpViewerBookmarks } from '../../../../src/components/ui/display'
import type { CodeEditorBookmarkIcon } from '../../../../src/components/ui/form'

const VIEW_OPTIONS = [
  { value: 'raw', label: 'Raw 原始视图' },
  { value: 'pretty', label: 'Pretty 美化视图' },
  { value: 'hex', label: 'Hex 十六进制（禁用）' }
] as const

const ICON_OPTIONS: CodeEditorBookmarkIcon[] = ['flag', 'pin', 'hash', 'dot', 'check', 'warning', 'note']

const REQUEST_TEXT = [
  'POST /api/v1/auth/login HTTP/1.1',
  'Host: api.example.com',
  'Content-Type: application/json; charset=utf-8',
  'X-Request-Id: req-9f27c1ab',
  'User-Agent: DingdongSecurity/2.4',
  '',
  '{',
  '  "username": "security_admin",',
  '  "password": "DingDong@2026",',
  '  "otpCode": "482910",',
  '  "rememberMe": true,',
  '  "clientIp": "10.20.8.15"',
  '}'
].join('\r\n')

const RESPONSE_TEXT = [
  'HTTP/1.1 200 OK',
  'Content-Type: application/json; charset=utf-8',
  'Set-Cookie: session_id=sk_live_8f3a91c2; HttpOnly; Secure',
  'X-RateLimit-Remaining: 58',
  '',
  '{',
  '  "code": 0,',
  '  "message": "success",',
  '  "data": {',
  '    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo-signature",',
  '    "expiresIn": 7200,',
  '    "role": "admin"',
  '  }',
  '}'
].join('\r\n')

const request = { content: REQUEST_TEXT }
const response = { content: RESPONSE_TEXT }

function findRange(text: string, needle: string): { start: number; end: number } {
  const start = text.indexOf(needle)
  return { start: Math.max(0, start), end: Math.max(0, start) + needle.length }
}

function createInitialHighlights(): HttpViewerHighlights {
  return {
    request: [
      { ...findRange(REQUEST_TEXT, 'DingDong@2026'), color: 'rgb(var(--c-red-200, 254 202 202))' },
      { ...findRange(REQUEST_TEXT, '482910'), color: 'rgb(var(--c-yellow-200, 254 240 138))' }
    ],
    response: [
      { ...findRange(RESPONSE_TEXT, 'HttpOnly; Secure'), color: 'rgb(var(--c-green-200, 187 247 208))' }
    ]
  }
}

function createInitialBookmarks(): HttpViewerBookmarks {
  return {
    request: [
      { line: 4, note: '自定义链路追踪头 X-Request-Id，排查时优先核对', icon: 'flag', color: 'rgb(var(--c-blue-500, 59 130 246))' },
      { line: 9, note: '敏感字段：演示打码或高亮标注后可配合截图分享', icon: 'warning', color: 'rgb(var(--c-red-500, 239 68 68))' }
    ],
    response: [
      { line: 3, note: '会话 Cookie 已开启 HttpOnly 与 Secure 属性', icon: 'check', color: 'rgb(var(--c-green-500, 34 197 94))' }
    ]
  }
}

const viewMode = ref<'raw' | 'pretty' | 'hex'>('raw')
const highlightable = ref(true)
const bookmarkable = ref(true)
const bookmarkIcon = ref<CodeEditorBookmarkIcon>('flag')
const bookmarkColor = 'rgb(var(--c-blue-500, 59 130 246))'

const highlights = ref<HttpViewerHighlights>(createInitialHighlights())
const bookmarks = ref<HttpViewerBookmarks>(createInitialBookmarks())
const jsonDraft = ref('')
const feedback = ref('')

function serializeModel() {
  return JSON.stringify({ highlights: highlights.value, bookmarks: bookmarks.value }, null, 2)
}

function syncJsonFromModel() {
  jsonDraft.value = serializeModel()
}

syncJsonFromModel()

watch([highlights, bookmarks], () => {
  syncJsonFromModel()
}, { deep: true })

const countHighlights = computed(() =>
  (highlights.value.request?.length ?? 0) + (highlights.value.response?.length ?? 0)
)
const countBookmarks = computed(() =>
  (bookmarks.value.request?.length ?? 0) + (bookmarks.value.response?.length ?? 0)
)

function flash(msg: string) {
  feedback.value = msg
}

function applyJson() {
  try {
    const parsed = JSON.parse(jsonDraft.value) as { highlights?: HttpViewerHighlights; bookmarks?: HttpViewerBookmarks }
    highlights.value = parsed.highlights ?? {}
    bookmarks.value = parsed.bookmarks ?? {}
    syncJsonFromModel()
    flash('已从 JSON 恢复高亮与书签模型，界面已实时更新。')
  } catch (err) {
    flash(`JSON 解析失败：${err instanceof Error ? err.message : String(err)}`)
  }
}

async function copyJson() {
  try {
    await navigator.clipboard.writeText(serializeModel())
    flash('模型 JSON 已复制到剪贴板，可粘贴到外部存储后再通过「应用 JSON」恢复。')
  } catch {
    jsonDraft.value = serializeModel()
    flash('当前环境限制剪贴板权限，请直接全选上方文本框内容复制。')
  }
}

function resetInitial() {
  highlights.value = createInitialHighlights()
  bookmarks.value = createInitialBookmarks()
  syncJsonFromModel()
  flash('已恢复初始高亮与书签示例。')
}
</script>
