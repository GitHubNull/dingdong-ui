export const codeEditorLanguages = [
  { value: 'css', label: 'CSS' },
  { value: 'js', label: 'JavaScript' },
  { value: 'html', label: 'HTML' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'go', label: 'Go' },
  { value: 'python', label: 'Python' },
  { value: 'json', label: 'JSON' },
  { value: 'xml', label: 'XML' },
  { value: 'http', label: 'HTTP' }
] as const

export type CodeEditorDemoLanguage = (typeof codeEditorLanguages)[number]['value']

export const codeEditorSamples: Record<CodeEditorDemoLanguage, string> = {
  json: `{
  "name": "dingdong-ui",
  "version": "0.10.8",
  "private": true,
  "proxy": {
    "host": "127.0.0.1",
    "port": 8080,
    "https": true
  },
  "rules": ["*.example.com", "*.local.dev"],
  "endpoints": ["https://api.example.com/v1/projects/dingdong/config?include=metadata&verbose=true"]
}`,
  js: `// 请求工具：带超时与重试
import { createClient } from './client'

const DEFAULTS = { timeout: 5000, retries: 3 }
const re = /^https?:\\/\\//i

export async function request(url, options = {}) {
  const config = { ...DEFAULTS, ...options }
  if (!re.test(url)) throw new Error(\`Invalid URL: \${url}\`)
  for (let attempt = 1; attempt <= config.retries; attempt++) {
    try {
      return await createClient(url, config)
    } catch (error) {
      console.warn('retry', attempt, error)
    }
  }
  return null
}`,
  css: `:root {
  --brand: #3b82f6;
}

.card {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
}

/* hover 状态与响应式 */
.card:hover > .card__title {
  color: var(--brand);
  transition: color 0.2s ease;
}

@media (max-width: 640px) {
  .card { flex-direction: column; }
}`,
  html: `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>Dingdong UI</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; }
    </style>
  </head>
  <body>
    <main id="app" class="page">
      <h1>你好，组件库</h1>
      <script>
        const ready = true;
        console.log('ready:', ready);
      </script>
    </main>
  </body>
</html>`,
  vue: `<template>
  <section class="counter">
    <h2>{{ title }}</h2>
    <p>当前计数：{{ count }}</p>
    <button type="button" @click="increment">+1</button>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const title = ref('计数器')
const count = ref(0)

function increment(): void {
  count.value += 1
}
</script>

<style scoped>
.counter { padding: 16px; border: 1px solid #e5e7eb; border-radius: 12px; }
button { color: #2563eb; }
</style>`,
  go: `package main

import (
	"fmt"
	"strings"
)

// Config 表示运行配置
type Config struct {
	Host    string
	Port    int
	Enabled bool
}

func main() {
	cfg := Config{Host: "127.0.0.1", Port: 8080, Enabled: true}
	raw := \`multi-line
raw string\`
	fmt.Println(strings.ToUpper(cfg.Host), cfg.Port, raw)
}`,
  python: `from dataclasses import dataclass

@dataclass
class ProxyConfig:
    """代理配置
    支持本地调试
    """
    host: str = "127.0.0.1"
    port: int = 8080
    https: bool = True

def describe(config: ProxyConfig) -> str:
    # 返回可读描述
    protocol = "https" if config.https else "http"
    return f"{protocol}://{config.host}:{config.port}"

print(describe(ProxyConfig()))`,
  http: `POST /v1/projects/dingdong/proxy/rules HTTP/1.1
Host: api.example.com
Content-Type: application/json; charset=utf-8
Authorization: Bearer demo-token
Accept: application/json
X-Trace-Id: 8f3c2a1b

{
  "pattern": "*.example.com",
  "action": "intercept",
  "enabled": true,
  "tags": ["dns", "https"],
  "weight": 10
}`,
  xml: `<?xml version="1.0" encoding="UTF-8"?>
<!-- 应用配置 -->
<config version="1.0">
  <proxy host="127.0.0.1" port="8080" https="true" />
  <rules>
    <rule pattern="*.example.com" />
    <rule pattern="*.local.dev" />
  </rules>
  <description><![CDATA[默认代理配置 <local>]]></description>
</config>`
}
