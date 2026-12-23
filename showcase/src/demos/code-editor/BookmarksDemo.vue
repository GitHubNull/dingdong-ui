<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">
        {{ t('默认图标', 'Default icon') }}
        <select v-model="bookmarkIcon" class="demo-ce__select">
          <option v-for="icon in iconOptions" :key="icon" :value="icon">{{ icon }}</option>
        </select>
      </label>
      <label class="demo-ce__label">
        {{ t('默认颜色', 'Default color') }}
        <select v-model="bookmarkColor" class="demo-ce__select">
          <option value="">{{ t('主题强调色', 'Accent') }}</option>
          <option v-for="color in colorOptions" :key="color.value" :value="color.value">{{ color.label }}</option>
        </select>
      </label>
    </div>

    <GCodeEditor
      v-model="code"
      v-model:bookmarks="bookmarks"
      language="js"
      :bookmark-icon="bookmarkIcon"
      :bookmark-color="bookmarkColor || undefined"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__note">
      {{ t('v-model:bookmarks 同步：', 'v-model:bookmarks sync:') }}
      <template v-if="bookmarks.length">
        <span v-for="mark in bookmarks" :key="mark.line" class="demo-ce__chip">
          L{{ mark.line }}{{ mark.note ? ` · ${mark.note}` : '' }}{{ mark.icon ? ` · ${mark.icon}` : '' }}
        </span>
      </template>
      <span v-else>{{ t('暂无（悬停行号点击标记图标添加）', 'None (hover a line number and click the flag icon)') }}</span>
    </p>

    <p class="demo-ce__hint">
      {{ t(
        '悬停行号点标记图标即创建标记并弹出编辑浮层：注释输入、7 种图标预设与 6 种颜色预设，Enter 保存、Escape 取消；与默认配置一致的字段不写入覆盖。标记行行号着色并显示圆点（title 为注释），悬停标记图标浮层提示注释与「点击编辑」，点击进入编辑。默认图标/颜色由 bookmarkIcon / bookmarkColor 控制，单个标记可在浮层内覆盖。',
        'Hover a line number and click the mark icon to create a bookmark and open the editor popup: note input, 7 icon presets and 6 color presets, Enter saves and Escape cancels; fields matching the defaults are not persisted as overrides. Marked lines get a colored number and a dot (title = note); hovering the marked icon shows a popup with the note and an edit hint, and clicking it opens the editor. The defaults come from bookmarkIcon / bookmarkColor, and each bookmark can override them in the popup.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const iconOptions: CodeEditorBookmarkIcon[] = ['flag', 'pin', 'hash', 'dot', 'check', 'warning', 'note']
const colorOptions = computed(() => [
  { value: 'rgb(var(--c-blue-500, 59 130 246))', label: t('蓝', 'Blue') },
  { value: 'rgb(var(--c-green-500, 34 197 94))', label: t('绿', 'Green') },
  { value: 'rgb(var(--c-amber-500, 245 158 11))', label: t('琥珀', 'Amber') },
  { value: 'rgb(var(--c-red-500, 239 68 68))', label: t('红', 'Red') },
  { value: 'rgb(var(--c-violet-500, 139 92 246))', label: t('紫', 'Violet') }
])

const code = ref(`// 入口：已带 note 图标标记
import { createApp } from 'vue'

const app = createApp(App)

app.mount('#app')

// 本行用 check 图标 + 绿色，试试点击圆点编辑
export const ready = true`)
const bookmarks = ref<CodeEditorBookmark[]>([
  { line: 1, note: t('应用入口', 'App entry'), icon: 'note' },
  { line: 7, note: t('就绪标记（自定义图标/颜色）', 'Ready (custom icon & color)'), icon: 'check', color: 'rgb(var(--c-green-500, 34 197 94))' }
])
const bookmarkIcon = ref<CodeEditorBookmarkIcon>('flag')
const bookmarkColor = ref('')
</script>

<style scoped>
.demo-ce {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-ce__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.demo-ce__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
}
.demo-ce__select {
  padding: 3px 6px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-800, 31 41 55));
}
.demo-ce__note {
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
  color: rgb(var(--c-gray-600, 75 85 99));
}
.demo-ce__chip {
  display: inline-block;
  margin: 0 6px 2px 0;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgb(var(--c-gray-100, 243 244 246));
  color: rgb(var(--c-gray-700, 55 65 81));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
