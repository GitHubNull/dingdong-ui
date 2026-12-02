<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-4">
      <label for="spacer-grow" class="text-sm font-medium text-gray-700">{{ t('grow 权重', 'grow factor') }}</label>
      <input
        id="spacer-grow"
        v-model.number="grow"
        type="range"
        min="0"
        max="4"
        step="1"
        class="w-40 accent-blue-600"
      />
      <span class="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700">{{ grow }}</span>
    </div>

    <div>
      <p class="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
        {{ t('横向：撑开工具栏两端', 'Row: pushes toolbar ends apart') }}
      </p>
      <GStack direction="row" align="center" gap="sm" class="rounded-xl border border-gray-200 p-3">
        <span class="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">{{ t('左侧', 'Left') }}</span>
        <GSpacer :grow="grow" class="self-stretch rounded border border-dashed border-gray-300 bg-gray-50" />
        <span class="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{{ t('右侧', 'Right') }}</span>
      </GStack>
    </div>

    <div>
      <p class="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
        {{ t('纵向：把内容推到底部', 'Column: pushes content to the bottom') }}
      </p>
      <GStack direction="column" gap="sm" class="h-48 rounded-xl border border-gray-200 p-3">
        <span class="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">{{ t('顶部', 'Top') }}</span>
        <GSpacer :grow="grow" class="rounded border border-dashed border-gray-300 bg-gray-50" />
        <span class="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{{ t('底部', 'Bottom') }}</span>
      </GStack>
    </div>

    <p class="text-sm leading-6 text-gray-500">
      {{
        t(
          'grow 是伸缩权重：0 时 GSpacer 不占多余空间，数值越大分到的剩余空间越多。虚线框仅用于可视化间隔本身；父级需要是 flex 布局（如 GStack）。',
          'grow is the flex weight: at 0 the GSpacer takes no extra space, and larger values claim more of the remaining space. The dashed outline only visualizes the spacer; the parent must be a flex layout (such as GStack).'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSpacer, GStack } from '../../../../src/components/ui/layout/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const grow = ref(1)
</script>
