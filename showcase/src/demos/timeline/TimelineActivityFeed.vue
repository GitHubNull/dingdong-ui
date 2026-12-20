<template>
  <div class="space-y-2">
    <div class="mx-auto max-w-2xl">
      <div class="mb-4 flex items-center gap-3">
        <DdHistory size="16" class="text-gray-500" />
        <span class="text-lg font-semibold text-gray-900">{{ t('最近动态', 'Recent Activity') }}</span>
      </div>
      <GTimeline :value="entries" data-key="id">
        <template #opposite="{ item }">
          <span class="whitespace-nowrap text-xs text-gray-400">{{ item.date }}</span>
        </template>
        <template #marker="{ item }">
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            :class="item.tone"
            aria-hidden="true"
          >
            {{ item.avatar }}
          </span>
        </template>
        <template #content="{ item }">
          <div class="pb-6">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-gray-900">{{ item.who }}</span>
              <span class="text-gray-500">{{ item.action }}</span>
              <span class="font-medium text-blue-600">{{ item.target }}</span>
              <template v-if="item.repo">
                <span class="text-gray-500">{{ t('至', 'to') }}</span>
                <code class="rounded bg-gray-100 px-2 py-0.5 font-mono text-sm text-gray-700">
                  {{ item.repo }}
                </code>
              </template>
            </div>
            <p v-if="item.description" class="mt-2 text-sm text-gray-600">{{ item.description }}</p>
            <div v-if="item.details" class="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <ul class="space-y-1">
                <li
                  v-for="detail in item.details"
                  :key="detail"
                  class="flex items-start gap-2 font-mono text-sm text-gray-600"
                >
                  <DdMinus size="12" class="mt-1.5 shrink-0 text-gray-400" />
                  {{ detail }}
                </li>
              </ul>
            </div>
          </div>
        </template>
      </GTimeline>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Activity Feed：marker 用头像色块展示操作者，opposite 显示相对时间，content 组合姓名、动作、目标、仓库标签与提交明细。', 'Official Activity Feed: marker shows the actor as an avatar, opposite shows the time, and content combines name, action, target, repository chip and commit details.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DdHistory, DdMinus } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTimeline } from '../../../../src/components/ui/display/index.ts'
import { createActivityFeed, initials } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface FeedExtra {
  action: string
  target: string
  repo?: string
  description?: string
  details?: string[]
}

const extras = computed<FeedExtra[]>(() => [
  {
    action: t('推送了', 'pushed'),
    target: t('3 次提交', '3 commits'),
    repo: 'main',
    details: [
      t('fix: 修复虚拟滚动边界重算', 'fix: resolve virtual range bounds'),
      t('feat: 新增深色模式开关', 'feat: add dark mode toggle'),
      t('chore: 升级依赖', 'chore: update dependencies')
    ]
  },
  {
    action: t('打开了', 'opened'),
    target: t('合并请求 #142', 'pull request #142'),
    repo: 'feature/auth',
    description: t('实现 OAuth2 登录流程', 'Implement OAuth2 authentication flow')
  },
  {
    action: t('评论了', 'commented on'),
    target: t('问题 #89', 'issue #89'),
    description: t('已定位根因，正在修复中。', 'I found the root cause and am working on a fix.')
  },
  {
    action: t('合并了', 'merged'),
    target: t('合并请求 #138', 'pull request #138'),
    repo: 'main'
  },
  {
    action: t('发布了', 'created'),
    target: t('版本 v2.4.0', 'release v2.4.0'),
    description: t('性能优化与问题修复。', 'Performance improvements and bug fixes')
  }
])

const entries = computed(() =>
  createActivityFeed().map((item, index) => ({
    ...item,
    avatar: initials(item.who),
    ...extras.value[index % extras.value.length]
  }))
)
</script>
