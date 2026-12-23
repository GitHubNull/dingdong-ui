<template>
  <div class="grid gap-4">
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <GCheckbox v-model="dark" :label="t('深色主题', 'Dark theme')" />
      <GCheckbox v-model="lineNumbers" :label="t('显示行号', 'Line numbers')" />
      <GCheckbox v-model="readonly" :label="t('只读', 'Readonly')" />
      <GCheckbox v-model="searchAutoHide" :label="t('搜索面板自动隐藏', 'Auto-hide find panel')" />
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <span>{{ t('语言', 'Language') }}</span>
        <select
          v-model="language"
          class="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 outline-none focus:border-primary-500"
        >
          <option v-for="item in codeEditorLanguages" :key="item.value" :value="item.value">{{ item.label }}</option>
        </select>
      </label>
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <span>{{ t('标尺列', 'Ruler column') }}</span>
        <input
          v-model.number="rulerColumn"
          type="number"
          min="0"
          max="200"
          class="w-16 rounded-lg border border-gray-300 px-2 py-1 text-xs text-gray-700 outline-none focus:border-primary-500"
        />
      </label>
      <GCheckbox v-model="showMinimap" :label="t('小地图', 'Minimap')" />
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <span>{{ t('标记图标', 'Mark icon') }}</span>
        <select v-model="bookmarkIcon" class="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 outline-none focus:border-primary-500">
          <option v-for="icon in bookmarkIconOptions" :key="icon" :value="icon">{{ icon }}</option>
        </select>
      </label>
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <span>{{ t('标记颜色', 'Mark color') }}</span>
        <select v-model="bookmarkColor" class="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 outline-none focus:border-primary-500">
          <option v-for="color in bookmarkColorOptions" :key="color.value" :value="color.value">{{ color.label }}</option>
        </select>
      </label>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:bookmarks="bookmarks"
      v-model:highlights="highlights"
      v-model:font-size="fontSize"
      v-model:line-height="lineHeight"
      v-model:tab-size="tabSize"
      v-model:ruler-column="rulerColumn"
      :language="language"
      :theme="dark ? 'dark' : 'light'"
      :show-line-numbers="lineNumbers"
      :readonly="readonly"
      :search-auto-hide="searchAutoHide"
      :show-minimap="showMinimap"
      :bookmark-icon="bookmarkIcon"
      :bookmark-color="bookmarkColor || undefined"
      min-height="260px"
      max-height="420px"
      export-file-name="sample"
      :placeholder="t('在此输入代码', 'Type code here')"
      @focus="focused = true"
      @blur="focused = false"
      @line-change="activeLine = $event"
    />

    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>
        {{ t('行数', 'Lines') }}：{{ lineCount }} · {{ t('字符数', 'Characters') }}：{{ code.length }} ·
        {{ t('字号', 'Font') }}：{{ fontSize }}px / {{ lineHeight }}px · Tab {{ tabSize }}
        · {{ t('标记', 'Bookmarks') }}：{{ bookmarks.length }} · {{ t('高亮', 'Highlights') }}：{{ highlights.length }} · {{ t('活动行', 'Active line') }}：{{ activeLine }}
      </span>
      <button
        type="button"
        class="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
        @click="resetCode"
      >
        {{ t('恢复示例', 'Restore sample') }}
      </button>
    </div>

    <p class="text-xs leading-relaxed text-gray-500">
      {{ t('工具栏可切换软换行/不可打印字符、打开查找替换面板与显示设置；右侧小地图可点击或拖动定位；', 'The toolbar toggles soft wrap, invisible characters, find & replace and display settings; the right minimap supports click/drag scrolling; ') }}
      {{ t('右键可打开编码转换/背景高亮/二维码菜单（选中文本可设多色背景块并取消）；行号悬停可复制或添加带图标/颜色与注释的标记，悬停已标记图标可查看注释；', 'right-click opens encoding, background highlight & QR actions (color-highlight selected text and remove it); hover a line number to copy or bookmark it with icon, color and note; hovering a marked icon shows its note; ') }}
      {{ t('快捷键：Ctrl+F / Ctrl+H 查找替换，Ctrl+Z / Ctrl+Shift+Z 撤销重做，Ctrl+↑/↓ 移动行，Ctrl+D 删除行，Ctrl+滚轮或 Ctrl+Shift+± 缩放字号。', 'shortcuts: Ctrl+F / Ctrl+H find & replace, Ctrl+Z / Ctrl+Shift+Z undo & redo, Ctrl+↑/↓ move lines, Ctrl+D delete line, Ctrl+wheel or Ctrl+Shift+± to zoom.') }}
    </p>
    <p class="text-xs" :class="focused ? 'text-primary-600' : 'text-gray-400'">
      {{ focused ? t('编辑器已聚焦', 'Editor is focused') : t('编辑器未聚焦', 'Editor is not focused') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon, CodeEditorHighlightRange } from '../../../../src/components/ui/types/form'
import {
  codeEditorLanguages,
  codeEditorSamples,
  type CodeEditorDemoLanguage
} from './codeEditorSamples'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const language = ref<CodeEditorDemoLanguage>('json')
const code = ref(codeEditorSamples.json)
const dark = ref(false)
const lineNumbers = ref(true)
const readonly = ref(false)
const searchAutoHide = ref(false)
const rulerColumn = ref(0)
const fontSize = ref(14)
const lineHeight = ref(22)
const tabSize = ref(2)
const focused = ref(false)
const activeLine = ref(1)
const bookmarks = ref<CodeEditorBookmark[]>([{ line: 2, note: t('示例标记：版本字段', 'Sample bookmark: version field') }])
const highlights = ref<CodeEditorHighlightRange[]>([])
const showMinimap = ref(true)
const bookmarkIconOptions: CodeEditorBookmarkIcon[] = ['flag', 'pin', 'hash', 'dot', 'check', 'warning', 'note']
const bookmarkIcon = ref<CodeEditorBookmarkIcon>('flag')
const bookmarkColor = ref('')
const bookmarkColorOptions = computed(() => [
  { value: '', label: t('默认', 'Default') },
  { value: 'rgb(var(--c-blue-500, 59 130 246))', label: t('蓝色', 'Blue') },
  { value: 'rgb(var(--c-green-500, 34 197 94))', label: t('绿色', 'Green') },
  { value: 'rgb(var(--c-amber-500, 245 158 11))', label: t('琥珀', 'Amber') },
  { value: 'rgb(var(--c-red-500, 239 68 68))', label: t('红色', 'Red') },
  { value: 'rgb(var(--c-violet-500, 139 92 246))', label: t('紫色', 'Violet') }
])

const lineCount = computed(() => Math.max(1, code.value.split('\n').length))

watch(language, next => {
  code.value = codeEditorSamples[next]
  bookmarks.value = []
  highlights.value = []
  activeLine.value = 1
})

function resetCode(): void {
  code.value = codeEditorSamples[language.value]
  highlights.value = []
}
</script>
