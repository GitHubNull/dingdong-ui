<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="lineNumbers" :label="t('行号', 'Line numbers')" />
      <GCheckbox v-model="softWrap" :label="t('软换行', 'Soft wrap')" />
      <GCheckbox v-model="showInvisible" :label="t('不可打印字符', 'Invisible characters')" />
      <GCheckbox v-model="readonly" :label="t('只读', 'Readonly')" />
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :show-line-numbers="lineNumbers"
      :soft-wrap="softWrap"
      :show-invisible="showInvisible"
      :readonly="readonly"
      min-height="200px"
      max-height="300px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '关闭软换行后，超长行横向滚动（行号列保持固定）；开启「不可打印字符」后空格显示为 ·、Tab 显示为 →、换行显示为 ↵。悬停任意行号会出现复制与标记按钮，点击复制整行（不含换行）。',
        'With soft wrap off, long lines scroll horizontally (the gutter stays fixed); with invisible characters on, spaces render as ·, tabs as → and line breaks as ↵. Hover any line number to reveal copy & bookmark buttons — copy grabs the whole line without the trailing break.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const lineNumbers = ref(true)
const softWrap = ref(false)
const showInvisible = ref(true)
const readonly = ref(false)
const code = ref('const greeting = "hello world"\nconst config = { indent: "tab", showAll: true }\n\nfunction describe() {\n\treturn "这一行包含制表符与  连续空格"\n}\n\n// 这是一行很长的注释，用于观察软换行关闭时的横向滚动行为：lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt')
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
