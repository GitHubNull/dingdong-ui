<template>
  <div class="grid max-w-xl gap-6">
    <div class="grid gap-3">
      <GSearchInput
        v-model="query"
        :label="t('搜索文件', 'Search files')"
        :placeholder="t('按名称、类型或接口搜索', 'Search by name, type or endpoint')"
        :debounce="200"
        :show-settings="true"
        :clearable="true"
        :error="regexError"
        @search="handleSearch"
        @update:search-options="handleOptions"
        @clear="handleClear"
        @enter="handleEnter"
      />
      <p class="text-xs text-gray-500">
        {{ t('输入后 200ms 触发 search；Enter 立即搜索，Esc 清空。', 'search fires 200ms after typing; Enter searches immediately and Esc clears.') }}
      </p>
    </div>

    <div class="rounded-xl border border-gray-200">
      <div class="flex items-center justify-between border-b border-gray-100 px-4 py-2 text-xs text-gray-500">
        <span>{{ t('搜索结果', 'Results') }} · {{ results.length }}</span>
        <span>{{ t('Enter 次数', 'Enter count') }}：{{ enterCount }}</span>
      </div>
      <ul class="divide-y divide-gray-100">
        <li
          v-for="file in results"
          :key="file.name"
          class="flex items-center justify-between gap-3 px-4 py-2.5"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span class="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-[11px] font-medium text-gray-500">
              {{ file.ext }}
            </span>
            <div class="min-w-0">
              <p class="truncate font-mono text-sm text-gray-800">{{ file.name }}</p>
              <p class="text-xs text-gray-400">{{ t(file.typeZh, file.typeEn) }} · {{ file.size }}</p>
            </div>
          </div>
          <span class="shrink-0 font-mono text-xs text-gray-400">{{ file.source }}</span>
        </li>
        <li v-if="!results.length" class="px-4 py-6 text-center text-sm text-gray-400">
          {{ t('没有匹配项', 'No matches') }}
        </li>
      </ul>
    </div>

    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="text-gray-500">{{ t('搜索选项', 'Search options') }}</span>
      <span
        v-for="badge in optionBadges"
        :key="badge.key"
        class="rounded-full px-2 py-0.5"
        :class="badge.on ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'"
      >
        {{ badge.label }}
      </span>
      <span v-if="lastSearched" class="ml-auto text-gray-400">
        {{ t('上次搜索', 'Last search') }}：<code class="rounded bg-gray-100 px-1">{{ lastSearched }}</code>
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
      <div class="w-60">
        <GSearchInput
          v-model="quickQuery"
          size="sm"
          :show-settings="false"
          :placeholder="t('快速过滤（无设置面板）', 'Quick filter (no settings panel)')"
        />
      </div>
      <span class="text-xs text-gray-400">{{ t('当前值', 'Current value') }}：{{ quickQuery || '—' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSearchInput } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface SearchOptions {
  regex: boolean
  caseSensitive: boolean
  wholeWord: boolean
}

interface FileItem {
  name: string
  ext: string
  typeZh: string
  typeEn: string
  size: string
  source: string
}

const files: FileItem[] = [
  { name: 'login-request.json', ext: 'JSON', typeZh: '请求体', typeEn: 'Request body', size: '2.4 KB', source: 'POST /api/login' },
  { name: 'login-response.json', ext: 'JSON', typeZh: '响应体', typeEn: 'Response body', size: '1.1 KB', source: '200 /api/login' },
  { name: 'session.har', ext: 'HAR', typeZh: '抓包存档', typeEn: 'Capture archive', size: '158 KB', source: 'proxy/session' },
  { name: 'certificate.pem', ext: 'PEM', typeZh: '证书文件', typeEn: 'Certificate', size: '3.2 KB', source: 'tls/cert' },
  { name: 'rules.conf', ext: 'CONF', typeZh: '过滤规则', typeEn: 'Filter rules', size: '860 B', source: 'config/rules' },
  { name: 'headers.txt', ext: 'TXT', typeZh: '请求头', typeEn: 'Request headers', size: '512 B', source: 'GET /api/user' }
]

const query = ref('')
const quickQuery = ref('')
const lastSearched = ref('')
const enterCount = ref(0)
const options = ref<SearchOptions>({ regex: false, caseSensitive: false, wholeWord: false })

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildMatcher(value: string, opts: SearchOptions): ((text: string) => boolean) | null {
  const trimmed = value.trim()
  if (!trimmed) return () => true
  const source = opts.regex ? trimmed : escapeRegExp(trimmed)
  const pattern = opts.wholeWord ? `\\b(?:${source})\\b` : source
  try {
    const re = new RegExp(pattern, opts.caseSensitive ? '' : 'i')
    return (text: string) => re.test(text)
  } catch {
    return null
  }
}

const results = computed(() => {
  const matcher = buildMatcher(lastSearched.value, options.value)
  if (!matcher) return []
  return files.filter(
    (file) =>
      matcher(file.name) || matcher(t(file.typeZh, file.typeEn)) || matcher(file.source)
  )
})

const regexError = computed(() =>
  buildMatcher(lastSearched.value, options.value) === null
    ? t('正则表达式无效', 'Invalid regular expression')
    : ''
)

const optionBadges = computed(() => [
  { key: 'regex', label: t('正则', 'Regex'), on: options.value.regex },
  { key: 'caseSensitive', label: t('大小写敏感', 'Case sensitive'), on: options.value.caseSensitive },
  { key: 'wholeWord', label: t('全字匹配', 'Whole word'), on: options.value.wholeWord }
])

function handleSearch(value: string, opts: SearchOptions): void {
  lastSearched.value = value
  options.value = { ...opts }
}

function handleOptions(next: SearchOptions): void {
  options.value = { ...next }
}

function handleClear(): void {
  lastSearched.value = ''
}

function handleEnter(): void {
  enterCount.value += 1
}
</script>
