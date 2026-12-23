<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-render-external-font">
        <input v-model="useExternalFont" type="checkbox" class="accent-blue-600" />
        传入外部 fontSettings（字体设置入口改为只发事件）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-render-services">
        <input v-model="useHostRender" type="checkbox" class="accent-blue-600" />
        renderServices 接管「另存 / 复制源码」（宿主实现，日志见下）
      </label>
      <span class="text-gray-500">工具条「视图」菜单最下方的「字体设置」：未传 fontSettings 时打开内置弹窗，传入后仅 emit open-font-settings。</span>
    </div>
    <div class="h-[430px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', url: '/page/dashboard', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
        view="auto"
        response-view="render"
        :font-settings="useExternalFont ? externalFont : null"
        :render-services="useHostRender ? hostRenderServices : null"
        @open-font-settings="onOpenFontSettings"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-render-log">
      {{ log || '响应为 text/html：自动建议「渲染」视图，脚本已被剥离并显示计数提示；请求面板无「渲染」标签（建议渲染也回退原始）。' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const useExternalFont = ref(false)
const useHostRender = ref(false)
const externalFont = { family: 'ui-monospace, monospace', size: 14, lineHeight: 1.6 }
const log = ref('')

const hostRenderServices = {
  saveFile: async (content: string, filename: string, mime: string) => {
    log.value = `renderServices.saveFile：${filename}（${mime}，${content.length} 字符）— 宿主实现（如 Tauri 保存对话框），未触发浏览器下载。`
  },
  copyText: async (text: string) => {
    log.value = `renderServices.copyText：已复制渲染源码前 ${Math.min(60, text.length)} 字符（共 ${text.length} 字符）— 宿主实现（如 Tauri 剪贴板），未走 navigator.clipboard。`
  }
}

const request = {
  content: 'GET /page/dashboard HTTP/1.1\r\nHost: app.example.com\r\nAccept: text/html\r\n\r\n'
}
const response = {
  content:
    'HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\n\r\n' +
    '<!DOCTYPE html><html><head><title>仪表盘</title></head>' +
    '<body><h1 style="color:#2563eb">销售仪表盘</h1><p>今日订单 <b>1,024</b> 笔</p>' +
    '<script>console.log("tracker")<\/script><script>alert(1)<\/script></body></html>'
}

function onOpenFontSettings() {
  log.value = useExternalFont.value
    ? '已触发 open-font-settings 事件（外部 fontSettings 模式，宿主应打开自己的字体设置弹窗）。'
    : '打开内置字体设置弹窗（字体族 / 字号 8–48 / 行高 1–2.5，实时预览，保存后只作用于该面板）。'
}
</script>
