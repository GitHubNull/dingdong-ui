<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-bm-toggle">
        <input v-model="bookmarkable" type="checkbox" class="accent-blue-600" />
        允许行号书签（bookmarkable）
      </label>
      <label class="inline-flex items-center gap-1.5">
        默认图标（bookmarkIcon）
        <select v-model="bookmarkIcon" class="rounded border border-gray-300 px-1.5 py-1 text-xs" data-testid="demo-bm-icon">
          <option v-for="icon in ICON_OPTIONS" :key="icon" :value="icon">{{ icon }}</option>
        </select>
      </label>
      <span class="text-gray-500">悬停行号槽出现的「复制当前行」按钮带 .stop，点击只复制该行、不会触发书签。</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:bookmarks="bookmarks"
        :request="request"
        :response="response"
        layout="horizontal"
        view="raw"
        :bookmarkable="bookmarkable"
        :bookmark-icon="bookmarkIcon"
        bookmark-color="rgb(var(--c-blue-500, 59 130 246))"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-bm-count">
      当前模型：请求 {{ bookmarks.request?.length ?? 0 }} 条、响应 {{ bookmarks.response?.length ?? 0 }} 条书签。点击行号槽弹出注释编辑弹层（备注 + 7 种图标 + 6 种颜色），悬停槽内书签图标显示备注气泡；Hex 视图自动禁用。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpViewerBookmarks } from '../../../../src/components/ui/display/httpUtils/httpTypes'
import type { CodeEditorBookmarkIcon } from '../../../../src/components/ui/form'

const ICON_OPTIONS: CodeEditorBookmarkIcon[] = ['flag', 'pin', 'hash', 'dot', 'check', 'warning', 'note']

const REQUEST_TEXT = [
  'POST /api/v1/auth/login HTTP/1.1',
  'Host: api.example.com',
  'Content-Type: application/json; charset=utf-8',
  'X-Request-Id: req-9f27c1ab',
  '',
  '{',
  '  "username": "security_admin",',
  '  "password": "DingDong@2026",',
  '  "otpCode": "482910"',
  '}'
].join('\r\n')

const RESPONSE_TEXT = [
  'HTTP/1.1 200 OK',
  'Content-Type: application/json; charset=utf-8',
  'Set-Cookie: session_id=sk_live_8f3a91c2; HttpOnly; Secure',
  '',
  '{ "code": 0, "data": { "token": "eyJhbGciOiJIUzI1NiJ9.demo" } }'
].join('\r\n')

const request = { content: REQUEST_TEXT }
const response = { content: RESPONSE_TEXT }

const bookmarkable = ref(true)
const bookmarkIcon = ref<CodeEditorBookmarkIcon>('flag')
const bookmarks = ref<HttpViewerBookmarks>({
  request: [
    { line: 4, note: '自定义链路追踪头，排查时优先核对', icon: 'flag', color: 'rgb(var(--c-blue-500, 59 130 246))' },
    { line: 8, note: '敏感字段：标注后可配合截图分享', icon: 'warning', color: 'rgb(var(--c-red-500, 239 68 68))' }
  ],
  response: [
    { line: 3, note: '会话 Cookie 已开启 HttpOnly 与 Secure', icon: 'check', color: 'rgb(var(--c-green-500, 34 197 94))' }
  ]
})
</script>
