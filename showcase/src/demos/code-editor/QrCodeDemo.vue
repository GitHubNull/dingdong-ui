<template>
  <div class="demo-ce">
    <GCodeEditor
      v-model="code"
      language="text"
      min-height="200px"
      max-height="300px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '选中第一行的短文本，右键「生成二维码」会在弹窗中渲染 SVG 二维码（纠错等级 M、字节模式、版本 1–40 按内容自动选择）。第二行超过 256 字符（按 Unicode 码点计数），全选后生成会在弹窗内给出超限提示；空选区或无选区时菜单项禁用。弹窗点击遮罩、右上角关闭按钮或 Escape 均可关闭。',
        'Select the short first line and use context menu "Generate QR code" to render an SVG QR dialog (error correction M, byte mode, version 1–40 auto-selected by content). The second line exceeds 256 characters (counted by Unicode code points) — selecting all and generating shows the limit hint inside the dialog; empty selection or no selection disables the menu item. Close the dialog via the mask, the top-right close button or Escape.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'

const longText = 'QR-LIMIT-'.repeat(40)
const code = ref(`https://dingdong.dev/docs?from=code-editor
${longText}`)
const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}
</script>

<style scoped>
.demo-ce {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
