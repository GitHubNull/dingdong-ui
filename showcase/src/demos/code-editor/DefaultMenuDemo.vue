<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="readonly" :label="t('只读（编辑类菜单项禁用）', 'Readonly (edit menu items disabled)')" />
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :readonly="readonly"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '在编辑区任意位置右键即可打开默认菜单：撤销/重做、剪切/复制/粘贴/全选、编码转换（Base64/URL）、Hex 编解码、大小写转换、背景高亮（6 色子菜单 + 取消高亮）与生成二维码。无选区时剪切/复制、编码转换等项自动禁用；只读或禁用态下编辑类项一并禁用，悬停或键盘聚焦的菜单项以主题强调色高亮。',
        'Right-click anywhere in the editing area for the default menu: undo/redo, cut/copy/paste/select-all, encoding (Base64/URL), Hex encode/decode, case transforms, background highlight (6-color submenu + remove) and QR generation. Without a selection, cut/copy and transform items disable themselves; under readonly or disabled all editing items are disabled, and the hovered/focused item highlights with the accent color.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import { codeEditorSamples } from '../legacy/codeEditorSamples'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const readonly = ref(false)
const code = ref(codeEditorSamples.js)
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
