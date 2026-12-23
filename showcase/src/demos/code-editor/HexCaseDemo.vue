<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <label class="demo-ce__label">{{ t('前缀', 'Prefix') }}</label>
      <input v-model="hexFormat.prefix" class="demo-ce__input" placeholder="0x" />
      <label class="demo-ce__label">{{ t('分隔符', 'Separator') }}</label>
      <select v-model="hexFormat.separator" class="demo-ce__select">
        <option value=" ">{{ t('空格', 'Space') }}</option>
        <option value=",">{{ t('英文逗号', 'Comma') }}</option>
        <option value=", ">{{ t('逗号+空格', 'Comma + space') }}</option>
        <option value="">{{ t('无分隔相连', 'Compact') }}</option>
      </select>
      <label class="demo-ce__label">
        <input v-model="hexFormat.uppercase" type="checkbox" /> {{ t('大写 hex', 'Uppercase hex') }}
      </label>
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :hex-format="hexFormat"
      min-height="180px"
      max-height="260px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '选中「Ab中」后右键「编码转换 → Hex 编码」：第一项按上方 hexFormat（前缀/分隔符/大写）输出，另有 0xff 0x01、0xff,0x01、ff 01、ff,01、ff01 五种固定预设；Hex 按 UTF-8 字节编码（「中」占 3 字节），Unhex 解码容忍 0x 前缀与空格/逗号分隔并校验偶数长度。「大小写转换」提供转大写/转小写/首字母大写/反转大小写，与 Mod+Shift+U / Mod+Shift+L 一样只作用于当前选区。',
        'Select "Ab中" and use context menu "Encode → Hex encode": the first item uses the hexFormat above (prefix/separator/uppercase), plus five fixed presets (0xff 0x01, 0xff,0x01, ff 01, ff,01, ff01). Hex encodes UTF-8 bytes ("中" takes 3 bytes); Unhex accepts 0x prefixes and space/comma separators and validates even length. "Case transform" offers upper/lower/title/swap, and like Mod+Shift+U / Mod+Shift+L applies only to the current selection.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { CodeEditorHexFormat } from '../../../../src/components/ui/types/form'

const code = ref('Ab中')
const hexFormat = ref<CodeEditorHexFormat>({ prefix: '0x', separator: ' ', uppercase: false })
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
.demo-ce__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.demo-ce__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
}
.demo-ce__select,
.demo-ce__input {
  padding: 3px 6px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-800, 31 41 55));
}
.demo-ce__input {
  width: 72px;
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
