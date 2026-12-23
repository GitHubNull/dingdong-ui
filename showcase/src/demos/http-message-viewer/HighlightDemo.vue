<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-hl-toggle">
        <input v-model="highlightable" type="checkbox" class="accent-blue-600" />
        允许选区高亮（highlightable）
      </label>
      <span class="text-gray-500">选中 Raw / Pretty 视图中的可打印文本即可浮出 compact 色板；Hex 视图与空面板自动禁用。</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:highlights="highlights"
        :request="request"
        :response="response"
        layout="horizontal"
        view="raw"
        :highlightable="highlightable"
      />
    </div>
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <span class="text-gray-500" data-testid="demo-hl-count">
        当前模型：请求 {{ highlights.request?.length ?? 0 }} 段、响应 {{ highlights.response?.length ?? 0 }} 段（按侧隔离，互不串色）
      </span>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-hl-reset"
        @click="reset"
      >
        恢复初始高亮
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpViewerHighlights } from '../../../../src/components/ui/display/httpUtils/httpTypes'

const REQUEST_TEXT = [
  'POST /api/v1/auth/login HTTP/1.1',
  'Host: api.example.com',
  'Content-Type: application/json; charset=utf-8',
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
  '{',
  '  "code": 0,',
  '  "data": { "token": "eyJhbGciOiJIUzI1NiJ9.demo-signature", "expiresIn": 7200 }',
  '}'
].join('\r\n')

const request = { content: REQUEST_TEXT }
const response = { content: RESPONSE_TEXT }

function findRange(text: string, needle: string): { start: number; end: number } {
  const start = text.indexOf(needle)
  return { start: Math.max(0, start), end: Math.max(0, start) + needle.length }
}

function createInitial(): HttpViewerHighlights {
  return {
    request: [
      { ...findRange(REQUEST_TEXT, 'DingDong@2026'), color: 'rgb(var(--c-red-200, 254 202 202))' },
      { ...findRange(REQUEST_TEXT, '482910'), color: 'rgb(var(--c-yellow-300, 253 224 71) / 0.7)' }
    ],
    response: [
      { ...findRange(RESPONSE_TEXT, 'HttpOnly; Secure'), color: 'rgb(var(--c-green-200, 187 247 208))' }
    ]
  }
}

const highlightable = ref(true)
const highlights = ref<HttpViewerHighlights>(createInitial())

function reset() {
  highlights.value = createInitial()
}
</script>
