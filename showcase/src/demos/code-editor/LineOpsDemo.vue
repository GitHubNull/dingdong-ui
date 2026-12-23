<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="customKeys" :label="t('自定义快捷键（Alt+↑/↓ 移动，Alt+Backspace 删行）', 'Custom shortcuts (Alt+↑/↓ move, Alt+Backspace delete line)')" />
      <GCheckbox v-model="readonly" :label="t('只读（快捷键不生效）', 'Readonly (shortcuts disabled)')" />
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :readonly="readonly"
      :shortcuts="customKeys ? customShortcuts : undefined"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '默认 Mod+↑/↓ 移动当前行或选区覆盖的多行（选区含行尾换行时自动排除下一行；已在首/末行越界时无操作），Mod+D 删除当前行或选区覆盖的多行。撤销 / 重做默认 Mod+Z / Mod+Shift+Z，未自定义 redo 时额外兼容 Mod+Y（Windows 习惯）；Tab 键插入 tabSize 个空格（只读 / 禁用不修改），缩放默认快捷键额外兼容小键盘 +/-。Mod 同时匹配 Ctrl 与 Cmd，可整表通过 shortcuts 重配；readonly / disabled 下移动、删除、大小写等编辑类快捷键全部不生效。',
        'By default Mod+↑/↓ moves the current line or all lines covered by the selection (a trailing newline in the selection is excluded; no-op at the first/last line), and Mod+D deletes line(s). Undo / redo default to Mod+Z / Mod+Shift+Z, with Mod+Y (Windows habit) also accepted while redo is uncustomized; Tab inserts tabSize spaces (no-op when readonly / disabled), and the default zoom shortcuts also accept the numpad +/-. Mod matches Ctrl or Cmd, and every entry can be remapped via shortcuts; under readonly / disabled all editing shortcuts (move, delete, case…) are inert.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import type { CodeEditorShortcuts } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customKeys = ref(true)
const readonly = ref(false)
const customShortcuts: CodeEditorShortcuts = {
  moveLineUp: 'Alt+ArrowUp',
  moveLineDown: 'Alt+ArrowDown',
  deleteLine: 'Alt+Backspace'
}
const code = ref(`// 本演示把移动行/删除行改绑到 Alt 组合键
export function first() {
  return '选我，按 Alt+↑/↓ 试试整行移动'
}

export function second() {
  return '光标停在这行按 Alt+Backspace 删除整行'
}

export function third() {
  return '多行选区也可整体移动或删除'
}`)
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
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
