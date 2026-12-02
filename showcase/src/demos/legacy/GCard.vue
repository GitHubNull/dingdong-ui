<template>
  <div class="space-y-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <GCard :title="t('发布计划', 'Release plan')" :shadow="shadow" :bordered="bordered" :hoverable="hoverable">
        <template #extra>
          <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
            {{ t('进行中', 'In progress') }}
          </span>
        </template>
        <p class="text-sm leading-6 text-gray-600">
          {{
            t(
              '标题由 title 或 header 插槽提供，正文放入默认插槽，操作按钮放在 extra 与 footer 插槽。',
              'The title comes from the title prop or header slot; the body uses the default slot and actions live in the extra and footer slots.'
            )
          }}
        </p>
        <div class="mt-4">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">{{ t('完成度', 'Completion') }}</span>
            <span class="font-medium text-gray-900">{{ progress }}%</span>
          </div>
          <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
            <div class="h-full rounded-full bg-emerald-500 transition-all" :style="{ width: `${progress}%` }"></div>
          </div>
        </div>
        <template #footer>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs text-gray-500">
              {{ t('最近动作', 'Last action') }}：{{ lastActionText }}
            </span>
            <div class="flex items-center gap-2">
              <GButton variant="secondary" size="xs" @click="advance">{{ t('推进 10%', 'Advance 10%') }}</GButton>
              <GButton :variant="favorited ? 'success' : 'primary'" size="xs" @click="toggleFavorite">
                {{ favorited ? t('已收藏', 'Favorited') : t('收藏', 'Favorite') }}
              </GButton>
            </div>
          </div>
        </template>
      </GCard>

      <GCard :shadow="shadow" :bordered="bordered" :hoverable="hoverable">
        <template #header>
          <div class="flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
              DD
            </span>
            <div>
              <p class="text-sm font-semibold text-gray-900">{{ t('实时外观控制', 'Live appearance controls') }}</p>
              <p class="text-xs text-gray-500">{{ t('header 插槽完全接管标题区', 'The header slot fully owns the header area') }}</p>
            </div>
          </div>
        </template>
        <div class="space-y-4 text-sm text-gray-600">
          <p>{{ t('下方控件实时修改两张卡片的属性：', 'The controls below update both cards in real time:') }}</p>
          <div>
            <p class="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">shadow</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="option in shadowOptions"
                :key="option.value"
                type="button"
                class="rounded-md border px-2.5 py-1 text-xs transition-colors"
                :class="
                  shadow === option.value
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                "
                @click="shadow = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-4">
            <label class="inline-flex items-center gap-2 text-sm text-gray-700">
              <input v-model="bordered" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
              bordered
            </label>
            <label class="inline-flex items-center gap-2 text-sm text-gray-700">
              <input v-model="hoverable" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
              hoverable
            </label>
          </div>
        </div>
        <template #footer>
          <p class="text-xs text-gray-500">
            {{
              t(
                'footer 插槽固定渲染在内容底部，适合放汇总信息与次要操作。',
                'The footer slot always renders at the bottom for summaries and secondary actions.'
              )
            }}
          </p>
        </template>
      </GCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'
import { GCard } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type CardShadow = 'none' | 'small' | 'medium' | 'large'

const progress = ref(40)
const favorited = ref(false)
const shadow = ref<CardShadow>('small')
const bordered = ref(true)
const hoverable = ref(false)

type CardAction = { type: 'advance'; value: number } | { type: 'favorite'; value: boolean }
const lastAction = ref<CardAction | null>(null)

const lastActionText = computed(() => {
  const action = lastAction.value
  if (!action) return t('暂无', 'None')
  if (action.type === 'advance') {
    return t(`完成度推进到 ${action.value}%`, `Completion advanced to ${action.value}%`)
  }
  return action.value ? t('已收藏发布计划', 'Release plan favorited') : t('已取消收藏', 'Favorite removed')
})

const shadowOptions = computed<Array<{ value: CardShadow; label: string }>>(() => [
  { value: 'none', label: t('无', 'None') },
  { value: 'small', label: t('小', 'Small') },
  { value: 'medium', label: t('中', 'Medium') },
  { value: 'large', label: t('大', 'Large') }
])

function advance(): void {
  progress.value = Math.min(100, progress.value + 10)
  lastAction.value = { type: 'advance', value: progress.value }
}

function toggleFavorite(): void {
  favorited.value = !favorited.value
  lastAction.value = { type: 'favorite', value: favorited.value }
}
</script>
