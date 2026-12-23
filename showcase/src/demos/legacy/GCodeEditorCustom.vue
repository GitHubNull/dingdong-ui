<template>
  <div class="grid gap-4">
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <GCheckbox v-model="horizontalNav" :label="t('水平搜索导航（←/→）', 'Horizontal find navigation (←/→)')" />
      <GCheckbox v-model="customOnly" :label="t('替换为完全自定义菜单', 'Replace with custom menu only')" />
    </div>

    <GCodeEditor
      v-model="code"
      v-model:bookmarks="marks"
      v-model:highlights="highlights"
      language="js"
      :show-line-numbers="true"
      :search-navigation="horizontalNav ? 'horizontal' : 'vertical'"
      :context-menu="customOnly ? customMenu : undefined"
      :context-menu-extra="customOnly ? undefined : extraMenu"
      min-height="220px"
      max-height="340px"
      export-file-name="custom-menu-demo"
      :placeholder="t('在此输入代码', 'Type code here')"
    />

    <div class="grid gap-1 text-xs text-gray-500">
      <p>
        {{ t('右键菜单：追加「选中转大写」「插入时间戳」与 5 级嵌套菜单；开启「替换为完全自定义菜单」后仅显示自定义项。', 'Right-click menu: extra “Uppercase selection”, “Insert timestamp” and a 5-level nested menu; enabling “Replace with custom menu only” shows only custom items.') }}
        {{ t('每个标记可单独配置图标与颜色；悬停已标记图标会显示注释内容与编辑提示。初始已对首行注释设置黄色背景高亮，右键「背景高亮」可改色或取消。', 'Each bookmark can override its icon and color; hovering a marked icon shows the note content and an edit hint. The first comment line starts with a yellow background highlight; right-click “Highlight selection” to recolor or remove it.') }}
      </p>
      <p>
        {{ t('标记（v-model:bookmarks）', 'Bookmarks (v-model:bookmarks)') }}：
        <template v-if="marks.length">
          <span v-for="mark in marks" :key="mark.line" class="mr-2 rounded bg-gray-100 px-1.5 py-0.5 text-gray-600">
            L{{ mark.line }}{{ mark.note ? ` · ${mark.note}` : '' }}
          </span>
        </template>
        <span v-else>{{ t('暂无（悬停行号点击标签图标添加）', 'None (hover a line number and click the flag icon)') }}</span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import type { CodeEditorBookmark, CodeEditorHighlightRange, CodeEditorMenuItem } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const sample = `// 右键尝试自定义菜单与五级子菜单
export function greet(name) {
  const message = 'hello ' + name
  return message.toUpperCase()
}`

const code = ref(sample)
const horizontalNav = ref(false)
const customOnly = ref(false)
const marks = ref<CodeEditorBookmark[]>([
  { line: 1, note: '起始注释行', icon: 'note', color: 'rgb(var(--c-amber-500, 245 158 11))' },
  { line: 3, note: '格式化前复查', icon: 'check', color: 'rgb(var(--c-green-500, 34 197 94))' }
])
const highlights = ref<CodeEditorHighlightRange[]>([{ start: 0, end: sample.split('\n')[0].length, color: 'var(--gce-hl-yellow)' }])

const extraMenu = computed<CodeEditorMenuItem[]>(() => [
  {
    id: 'uppercase',
    label: t('选中转大写', 'Uppercase selection'),
    action: (ctx, api) => {
      if (!ctx.hasSelection) return
      const upper = ctx.selection.toUpperCase()
      const next = ctx.value.slice(0, ctx.selectionStart) + upper + ctx.value.slice(ctx.selectionEnd)
      api.setValue(next, ctx.selectionStart + upper.length, ctx.selectionStart + upper.length)
    }
  },
  {
    id: 'timestamp',
    label: t('插入时间戳', 'Insert timestamp'),
    action: (_ctx, api) => api.insertText(new Date().toISOString())
  },
  {
    id: 'levels',
    label: t('五级菜单演示', 'Five-level menu demo'),
    children: [
      {
        label: '第 2 级',
        children: [
          {
            label: '第 3 级',
            children: [
              {
                label: '第 4 级',
                children: [
                  {
                    label: '第 5 级：插入标记',
                    action: (_ctx, api) => api.insertText(' /* L5 */')
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
])

const customMenu = computed<CodeEditorMenuItem[]>(() => [
  {
    id: 'header',
    label: t('插入注释头', 'Insert comment header'),
    action: (_ctx, api) => api.insertText('// dingdong-ui code editor\n')
  },
  {
    id: 'copy-selection',
    label: t('复制全部代码', 'Copy all code'),
    action: (_ctx, api) => { void api.copy(api.getValue()) }
  }
])
</script>
