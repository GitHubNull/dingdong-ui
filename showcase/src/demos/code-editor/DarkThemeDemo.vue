<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="dark" :label="t('深色主题（theme=dark）', 'Dark theme (theme=dark)')" />
    </div>

    <GCodeEditor
      v-model="code"
      language="json"
      :theme="dark ? 'dark' : 'light'"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        'theme 只接受 light / dark，默认 light。切到 dark 后根节点切换全部面板变量：编辑区、工具栏、显示设置菜单、查找面板、右键菜单、标记浮层与二维码弹窗一并变暗，无需逐个覆盖样式。',
        'theme accepts only light / dark (default light). Switching to dark flips palette variables on the root node: editing area, toolbar, display-settings menu, find panel, context menu, bookmark popups and the QR dialog all go dark — no per-surface style overrides needed.'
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

const dark = ref(true)
const code = ref(codeEditorSamples.json)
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
